"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  CapabilitiesMap,
  PermissionItem,
  StaffProfileItem,
} from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";
import { StaffProfileFormDrawer } from "./staff-profile-form-drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type Props = {
  initialProfiles: StaffProfileItem[];
  allPermissions: PermissionItem[];
  capabilities: CapabilitiesMap;
};

export function StaffProfilesClient({
  initialProfiles,
  allPermissions,
  capabilities,
}: Props) {
  const [profiles, setProfiles] = useState(initialProfiles);
  const [refreshing, setRefreshing] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<StaffProfileItem | null>(null);
  const [profileToDelete, setProfileToDelete] = useState<StaffProfileItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function refresh() {
    try {
      setRefreshing(true);
      const next = await dashboardApi.getStaffProfiles();
      setProfiles(next);
    } catch {
      toast.error("No se pudo refrescar la lista.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleDelete() {
    if (!profileToDelete) return;

    try {
      setDeleting(true);
      await dashboardApi.deleteStaffProfile(profileToDelete.id);
      await refresh();
      toast.success("Perfil eliminado correctamente.");
      setProfileToDelete(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "No se pudo eliminar el perfil."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 transition"
          >
            + Nuevo perfil
          </button>
        </div>

        <div
          className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${
            refreshing ? "opacity-50" : ""
          }`}
        >
          {profiles.length === 0 ? (
            <div className="col-span-full flex flex-col items-center py-16 text-center">
              <p className="text-sm font-medium text-neutral-900">
                No hay perfiles creados
              </p>
              <p className="mt-1 text-sm text-neutral-400">
                Crea un perfil para asignar permisos a los usuarios.
              </p>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="mt-4 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 transition"
              >
                Crear primer perfil
              </button>
            </div>
          ) : (
            profiles.map((profile) => (
              <div
                key={profile.id}
                className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-neutral-900 truncate">
                        {profile.name}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          profile.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        {profile.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </div>

                    {profile.description && (
                      <p className="mt-0.5 text-xs text-neutral-400 line-clamp-2">
                        {profile.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-neutral-500">
                  <span>
                    <span className="font-medium text-neutral-700">
                      {profile.permissions.length}
                    </span>{" "}
                    permisos
                  </span>
                  <span>
                    <span className="font-medium text-neutral-700">
                      {profile._count.users}
                    </span>{" "}
                    usuario(s)
                  </span>
                </div>

                {profile.permissions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from(
                      new Set(
                        profile.permissions.map((p) => p.permission.group)
                      )
                    ).map((group) => (
                      <span
                        key={group}
                        className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] text-neutral-600"
                      >
                        {group}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1 border-t border-neutral-100">
                  <button
                    type="button"
                    onClick={() => setEditingProfile(profile)}
                    className="flex-1 rounded-xl border border-neutral-200 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition"
                  >
                    Editar permisos
                  </button>

                  <button
                    type="button"
                    onClick={() => setProfileToDelete(profile)}
                    className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                    disabled={profile._count.users > 0}
                    title={
                      profile._count.users > 0
                        ? "Reasigna los usuarios antes de eliminar"
                        : undefined
                    }
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <StaffProfileFormDrawer
        open={createOpen}
        mode="create"
        profile={null}
        allPermissions={allPermissions}
        capabilities={capabilities}
        onClose={() => setCreateOpen(false)}
        onSuccess={async () => {
          setCreateOpen(false);
          await refresh();
        }}
      />

      <StaffProfileFormDrawer
        open={Boolean(editingProfile)}
        mode="edit"
        profile={editingProfile}
        allPermissions={allPermissions}
        capabilities={capabilities}
        onClose={() => setEditingProfile(null)}
        onSuccess={async () => {
          setEditingProfile(null);
          await refresh();
        }}
      />

      <ConfirmDialog
        open={Boolean(profileToDelete)}
        title="Eliminar perfil"
        description={
          profileToDelete
            ? `Vas a eliminar el perfil "${profileToDelete.name}". Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Eliminar perfil"
        cancelLabel="Cancelar"
        loading={deleting}
        onCancel={() => {
          if (!deleting) setProfileToDelete(null);
        }}
        onConfirm={handleDelete}
      />
    </>
  );
}