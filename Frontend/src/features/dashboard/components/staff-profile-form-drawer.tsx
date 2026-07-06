"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  CapabilitiesMap,
  CapabilityKey,
  CreateStaffProfilePayload,
  PermissionItem,
  StaffProfileItem,
  UpdateStaffProfilePayload,
} from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  profile: StaffProfileItem | null;
  allPermissions: PermissionItem[];
  capabilities: CapabilitiesMap;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
};

export function StaffProfileFormDrawer({
  open,
  mode,
  profile,
  allPermissions,
  capabilities,
  onClose,
  onSuccess,
}: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [selectedCapabilities, setSelectedCapabilities] = useState<
    Set<CapabilityKey>
  >(new Set());
  const [selectedExtraPermissionKeys, setSelectedExtraPermissionKeys] =
    useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const capabilityList = useMemo(
    () => Object.values(capabilities),
    [capabilities]
  );

  const permissionByKey = useMemo(() => {
    const map = new Map<string, PermissionItem>();
    for (const permission of allPermissions) {
      map.set(permission.key, permission);
    }
    return map;
  }, [allPermissions]);

  useEffect(() => {
    if (mode === "edit" && profile) {
  const currentPermissionKeys = new Set(
    profile.permissions.map((p) => p.permission.key)
  );

  const selectedCapabilityKeys = profile.capabilityKeys ?? [];

  const baselinePermissionKeys = new Set(
    selectedCapabilityKeys.flatMap(
      (capabilityKey) => capabilities[capabilityKey]?.baselinePermissionKeys ?? []
    )
  );

  const inferredExtraPermissionKeys = profile.permissions
    .map((p) => p.permission.key)
    .filter((key) => !baselinePermissionKeys.has(key));

  setName(profile.name);
  setDescription(profile.description ?? "");
  setIsActive(profile.isActive);
  setSelectedCapabilities(new Set(selectedCapabilityKeys));
  setSelectedExtraPermissionKeys(new Set(inferredExtraPermissionKeys));
  return;
}

    setName("");
    setDescription("");
    setIsActive(true);
    setSelectedCapabilities(new Set());
    setSelectedExtraPermissionKeys(new Set());
  }, [mode, profile, open, capabilityList, capabilities]);

  if (!open) return null;

  function toggleCapability(capabilityKey: CapabilityKey) {
    setSelectedCapabilities((prev) => {
      const next = new Set(prev);

      if (next.has(capabilityKey)) {
        next.delete(capabilityKey);

        const capability = capabilities[capabilityKey];
        setSelectedExtraPermissionKeys((currentExtras) => {
          const nextExtras = new Set(currentExtras);
          capability.optionalPermissionKeys.forEach((permissionKey) => {
            nextExtras.delete(permissionKey);
          });
          return nextExtras;
        });
      } else {
        next.add(capabilityKey);
      }

      return next;
    });
  }

  function toggleOptionalPermission(
    capabilityKey: CapabilityKey,
    permissionKey: string
  ) {
    if (!selectedCapabilities.has(capabilityKey)) return;

    setSelectedExtraPermissionKeys((prev) => {
      const next = new Set(prev);
      if (next.has(permissionKey)) next.delete(permissionKey);
      else next.add(permissionKey);
      return next;
    });
  }

  async function handleSubmit() {
    setError(null);

    if (!name.trim()) {
      setError("El nombre del perfil es obligatorio.");
      return;
    }

    if (selectedCapabilities.size === 0) {
      setError("Debes seleccionar al menos un módulo.");
      return;
    }

    try {
      setSubmitting(true);

      if (mode === "create") {
        const payload: CreateStaffProfilePayload = {
          name: name.trim(),
          description: description.trim() || undefined,
          isActive,
          capabilityKeys: Array.from(selectedCapabilities),
          extraPermissionKeys: Array.from(selectedExtraPermissionKeys),
        };

        await dashboardApi.createStaffProfile(payload);
        toast.success("Perfil creado correctamente.");
      } else if (profile) {
        const payload: UpdateStaffProfilePayload = {
          name: name.trim(),
          description: description.trim() || undefined,
          isActive,
          capabilityKeys: Array.from(selectedCapabilities),
          extraPermissionKeys: Array.from(selectedExtraPermissionKeys),
        };

        await dashboardApi.updateStaffProfile(profile.id, payload);
        toast.success("Perfil actualizado correctamente.");
      }

      await onSuccess();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "No se pudo guardar el perfil.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const content = (
    <>
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="fixed inset-0 z-[60] bg-black/20"
      />

      <aside className="fixed right-0 top-0 z-[70] flex h-screen w-full max-w-lg flex-col border-l border-neutral-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-neutral-900">
              {mode === "create" ? "Nuevo perfil" : "Editar perfil"}
            </h3>
            <p className="mt-0.5 text-sm text-neutral-500">
              Selecciona módulos base y acciones opcionales.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600 transition hover:bg-neutral-100"
          >
            Cerrar
          </button>
        </div>

        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-700">
                Nombre del perfil
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input"
                placeholder="Ej: Recepción, Contador"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-neutral-700">
                Descripción{" "}
                <span className="font-normal text-neutral-400">
                  (opcional)
                </span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="input resize-none"
                placeholder="Acceso al módulo de reservas y check-in"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3 transition hover:bg-neutral-50">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-neutral-900"
              />
              <div>
                <p className="text-sm font-medium text-neutral-900">
                  Perfil activo
                </p>
                <p className="text-xs text-neutral-500">
                  Si está inactivo no puede asignarse a nuevos usuarios.
                </p>
              </div>
            </label>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-neutral-700">
                  Módulos y acciones
                </label>
                <span className="text-xs text-neutral-400">
                  {selectedCapabilities.size} módulo(s) seleccionados
                </span>
              </div>

              <div className="space-y-3">
                {capabilityList.map((capability) => {
                  const isSelected = selectedCapabilities.has(capability.key);

                  return (
                    <div
                      key={capability.key}
                      className="overflow-hidden rounded-xl border border-neutral-200"
                    >
                      <label className="flex cursor-pointer items-start gap-3 bg-neutral-50 px-4 py-3 transition hover:bg-neutral-100">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleCapability(capability.key)}
                          className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-neutral-900"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-neutral-800">
                                {capability.label}
                              </p>
                              <p className="text-xs text-neutral-500">
                                Ruta: {capability.route}
                              </p>
                            </div>
                          </div>

                          <div className="mt-2">
                            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500">
                              Baseline automático
                            </p>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {capability.baselinePermissionKeys.map((permissionKey) => (
                                <span
                                  key={permissionKey}
                                  className="rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[11px] text-neutral-600"
                                >
                                  {permissionKey}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </label>

                      {capability.optionalPermissionKeys.length > 0 && (
                        <div className="divide-y divide-neutral-100">
                          {capability.optionalPermissionKeys.map((permissionKey) => {
                            const permission = permissionByKey.get(permissionKey);
                            const checked =
                              isSelected &&
                              selectedExtraPermissionKeys.has(permissionKey);

                            return (
                              <label
                                key={permissionKey}
                                className={`flex items-center gap-3 px-4 py-2.5 transition ${
                                  isSelected
                                    ? "cursor-pointer hover:bg-neutral-50"
                                    : "cursor-not-allowed bg-neutral-50/60 opacity-60"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={!isSelected}
                                  onChange={() =>
                                    toggleOptionalPermission(
                                      capability.key,
                                      permissionKey
                                    )
                                  }
                                  className="h-4 w-4 shrink-0 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
                                />

                                <div className="min-w-0">
                                  <p className="text-sm text-neutral-800">
                                    {permission?.label ?? permissionKey}
                                  </p>
                                  <p className="font-mono text-xs text-neutral-400">
                                    {permissionKey}
                                  </p>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-neutral-200 bg-white px-5 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
            >
              Cancelar
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
            >
              {submitting
                ? "Guardando..."
                : mode === "create"
                ? "Crear perfil"
                : "Guardar cambios"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );

  return createPortal(content, document.body);
}