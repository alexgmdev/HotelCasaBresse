"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  AdminUserItem,
  CreateUserPayload,
  StaffProfileItem,
  UpdateUserPayload,
} from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  user: AdminUserItem | null;
  profiles: StaffProfileItem[];
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
};

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  staffProfileId: string;
  phone: string;
  isActive: boolean;
};

const EMPTY: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  staffProfileId: "",
  phone: "",
  isActive: true,
};

export function UserFormDrawer({
  open,
  mode,
  user,
  profiles,
  onClose,
  onSuccess,
}: Props) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === "edit" && user) {
      setForm({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        password: "",
        staffProfileId: user.staffProfileId ?? "",
        phone: user.phone ?? "",
        isActive: user.isActive,
      });
      return;
    }
    setForm(EMPTY);
  }, [mode, user, open]);

  if (!open) return null;

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit() {
    setError(null);

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError("Nombre y apellido son obligatorios.");
      return;
    }
    if (!form.email.trim()) {
      setError("El correo es obligatorio.");
      return;
    }
    if (mode === "create" && form.password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    try {
      setSubmitting(true);

      if (mode === "create") {
        const payload: CreateUserPayload = {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          password: form.password,
          staffProfileId: form.staffProfileId || undefined,
          phone: form.phone || undefined,
        };
        await dashboardApi.createUser(payload);
        toast.success("Usuario creado correctamente.");
      } else if (user) {
        const payload: UpdateUserPayload = {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          staffProfileId: form.staffProfileId || null,
          phone: form.phone || undefined,
          isActive: form.isActive,
          ...(form.password ? { password: form.password } : {}),
        };
        await dashboardApi.updateUser(user.id, payload);
        toast.success("Usuario actualizado correctamente.");
      }

      await onSuccess();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "No se pudo guardar el usuario.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const activeProfiles = profiles.filter((p) => p.isActive);

  const content = (
    <>
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="fixed inset-0 z-[60] bg-black/20"
      />
      <aside className="fixed right-0 top-0 z-[70] h-screen w-full max-w-md border-l border-neutral-200 bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-neutral-900">
              {mode === "create" ? "Nuevo usuario" : "Editar usuario"}
            </h3>
            <p className="mt-0.5 text-sm text-neutral-500">
              {mode === "create"
                ? "Crea un usuario y asígnale un perfil."
                : "Modifica los datos del usuario."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-100 transition"
          >
            Cerrar
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
            {/* Nombre y apellido */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nombre">
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => set("firstName", e.target.value)}
                  className="input"
                  placeholder="Juan"
                />
              </Field>
              <Field label="Apellido">
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => set("lastName", e.target.value)}
                  className="input"
                  placeholder="Pérez"
                />
              </Field>
            </div>

            {/* Email */}
            <Field label="Correo electrónico">
              <input
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                className="input"
                placeholder="usuario@hotel.com"
              />
            </Field>

            {/* Contraseña */}
            <Field
              label={
                mode === "edit"
                  ? "Nueva contraseña (dejar vacío para no cambiar)"
                  : "Contraseña"
              }
            >
              <input
                type="password"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                className="input"
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
              />
            </Field>

            {/* Teléfono */}
            <Field label="Teléfono (opcional)">
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                className="input"
                placeholder="+57 300 000 0000"
              />
            </Field>

            {/* Perfil */}
            <Field label="Perfil de staff">
              <select
                value={form.staffProfileId}
                onChange={(e) => set("staffProfileId", e.target.value)}
                className="input"
              >
                <option value="">Sin perfil asignado</option>
                {activeProfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {!form.staffProfileId && (
                <p className="text-xs text-neutral-400 mt-1">
                  Sin perfil, el usuario no tendrá acceso al dashboard.
                </p>
              )}
            </Field>

            {/* Estado — solo en edición */}
            {mode === "edit" && (
              <label className="flex items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3 cursor-pointer hover:bg-neutral-50 transition">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => set("isActive", e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-neutral-900"
                />
                <div>
                  <p className="text-sm font-medium text-neutral-900">
                    Usuario activo
                  </p>
                  <p className="text-xs text-neutral-500">
                    Si está inactivo no podrá iniciar sesión.
                  </p>
                </div>
              </label>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-neutral-200 px-5 py-4 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50 transition"
            >
              {submitting
                ? "Guardando..."
                : mode === "create"
                ? "Crear usuario"
                : "Guardar cambios"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );

  return createPortal(content, document.body);
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-neutral-700">{label}</label>
      {children}
    </div>
  );
}