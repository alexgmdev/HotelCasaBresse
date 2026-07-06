"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AdminUserItem, StaffProfileItem } from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";
import { UserFormDrawer } from "./user-form-drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type Props = {
  initialUsers: AdminUserItem[];
  profiles: StaffProfileItem[];
};

export function UsersClient({ initialUsers, profiles }: Props) {
  const [users, setUsers] = useState(initialUsers);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null);
  const [userToDelete, setUserToDelete] = useState<AdminUserItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.staffProfile?.name ?? "").toLowerCase().includes(q)
    );
  }, [users, query]);

  async function refresh() {
    try {
      setRefreshing(true);
      const next = await dashboardApi.getUsers();
      setUsers(next);
    } catch {
      toast.error("No se pudo refrescar la lista.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleDelete() {
    if (!userToDelete) return;
    try {
      setDeleting(true);
      await dashboardApi.deleteUser(userToDelete.id);
      await refresh();
      toast.success("Usuario eliminado correctamente.");
      setUserToDelete(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "No se pudo eliminar el usuario."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4 border-b border-neutral-200 px-5 py-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, correo o perfil…"
            className="input max-w-xs"
          />
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 transition shrink-0"
          >
            + Nuevo usuario
          </button>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  Usuario
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  Perfil
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  Estado
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  Creado
                </th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className={refreshing ? "opacity-50" : ""}>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-sm text-neutral-400"
                  >
                    No se encontraron usuarios.
                  </td>
                </tr>
              ) : (
                filtered.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50 transition"
                  >
                    {/* Usuario */}
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-600">
                          {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div>
                          <p className="font-medium text-neutral-900">
                            {user.firstName} {user.lastName}
                            {user.isSuperAdmin && (
                              <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 uppercase tracking-wide">
                                Superadmin
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-neutral-400">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Perfil */}
                    <td className="px-5 py-3">
                      {user.staffProfile ? (
                        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs text-neutral-700">
                          {user.staffProfile.name}
                        </span>
                      ) : (
                        <span className="text-xs text-neutral-400">
                          Sin perfil
                        </span>
                      )}
                    </td>

                    {/* Estado */}
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          user.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        {user.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </td>

                    {/* Fecha */}
                    <td className="px-5 py-3 text-xs text-neutral-400">
                      {new Date(user.createdAt).toLocaleDateString("es-CO", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* Acciones */}
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingUser(user)}
                          className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs text-neutral-600 hover:bg-neutral-100 transition"
                        >
                          Editar
                        </button>
                        {!user.isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => setUserToDelete(user)}
                            className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 transition"
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <UserFormDrawer
        open={createOpen}
        mode="create"
        user={null}
        profiles={profiles}
        onClose={() => setCreateOpen(false)}
        onSuccess={async () => {
          setCreateOpen(false);
          await refresh();
        }}
      />

      <UserFormDrawer
        open={Boolean(editingUser)}
        mode="edit"
        user={editingUser}
        profiles={profiles}
        onClose={() => setEditingUser(null)}
        onSuccess={async () => {
          setEditingUser(null);
          await refresh();
        }}
      />

      <ConfirmDialog
        open={Boolean(userToDelete)}
        title="Eliminar usuario"
        description={
          userToDelete
            ? `Vas a eliminar a "${userToDelete.firstName} ${userToDelete.lastName}". Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Eliminar usuario"
        cancelLabel="Cancelar"
        loading={deleting}
        onCancel={() => { if (!deleting) setUserToDelete(null); }}
        onConfirm={handleDelete}
      />
    </>
  );
}