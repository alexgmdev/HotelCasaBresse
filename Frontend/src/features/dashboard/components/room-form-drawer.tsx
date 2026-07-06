"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  AdminRoomItem,
  CreateRoomPayload,
} from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";
import { RoomImagesManager } from "./room-images-manager";
import { RatePlansManager } from "./rate-plans-manager";

type RoomFormDrawerProps = {
  open: boolean;
  mode: "create" | "edit";
  room: AdminRoomItem | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
};

type RoomFormState = {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  capacity: string;
  basePriceCop: string;
  isActive: boolean;
};

const EMPTY_FORM: RoomFormState = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
  capacity: "1",
  basePriceCop: "",
  isActive: true,
};

export function RoomFormDrawer({
  open,
  mode,
  room,
  onClose,
  onSuccess,
}: RoomFormDrawerProps) {
  const [form, setForm] = useState<RoomFormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === "edit" && room) {
      setForm({
        name: room.name ?? "",
        slug: room.slug ?? "",
        shortDescription: room.shortDescription ?? "",
        description: room.description ?? "",
        capacity: String(room.capacity ?? 1),
        basePriceCop: String(room.basePriceCop ?? ""),
        isActive: Boolean(room.isActive),
      });
      return;
    }

    setForm(EMPTY_FORM);
  }, [mode, room, open]);

  if (!open) return null;

  function updateField<K extends keyof RoomFormState>(
    key: K,
    value: RoomFormState[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function slugify(value: string) {
    return value
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  //  EVITA QUE EL FORMULARIO SE ENVÍE AL DAR ENTER EN LOS INPUTS (EXCEPTO EN TEXTAREA)
  function handleKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    const target = e.target as HTMLElement;
    if (e.key === "Enter" && target.tagName !== "TEXTAREA") {
      e.preventDefault();
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const payload: CreateRoomPayload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      shortDescription: form.shortDescription.trim() || undefined,
      description: form.description.trim() || undefined,
      capacity: Number(form.capacity),
      basePriceCop: Number(form.basePriceCop),
      isActive: form.isActive,
    };

    if (!payload.name) {
      setError("El nombre es obligatorio.");
      return;
    }

    if (!payload.slug) {
      setError("El slug es obligatorio.");
      return;
    }

    if (!payload.capacity || payload.capacity < 1) {
      setError("La capacidad debe ser mayor o igual a 1.");
      return;
    }

    if (!payload.basePriceCop || payload.basePriceCop <= 0) {
      setError("El precio base debe ser mayor a 0.");
      return;
    }

    try {
      setSubmitting(true);

      if (mode === "create") {
        await dashboardApi.createRoom(payload);
      } else if (room) {
        await dashboardApi.updateRoom(room.id, payload);
      }

      await onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "No se pudo guardar la habitación.";

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Cerrar formulario de habitación"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/30"
      />

      <aside className="fixed right-0 top-0 z-50 h-screen w-full max-w-xl border-l border-neutral-200 bg-white shadow-2xl">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
            <div>
              <h3 className="text-base font-semibold text-neutral-900">
                {mode === "create" ? "Nueva habitación" : "Editar habitación"}
              </h3>
              <p className="mt-0.5 text-sm text-neutral-500">
                Configura nombre, slug, capacidad, precio y estado.
              </p>
            </div>

            <button
              type="button" // Evita comportamientos extraños de submit
              onClick={onClose}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600 transition hover:bg-neutral-100"
            >
              Cerrar
            </button>
          </div>

          {/* Agregado el onKeyDown para controlar los Enters manuales */}
          <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="flex h-full flex-col overflow-hidden">
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              <section className="grid gap-4 md:grid-cols-2">
                <Field>
                  <Label>Nombre</Label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      const value = e.target.value;
                      updateField("name", value);

                      if (mode === "create") {
                        updateField("slug", slugify(value));
                      }
                    }}
                    className="input"
                    required
                  />
                </Field>

                <Field>
                  <Label>Slug</Label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => updateField("slug", slugify(e.target.value))}
                    className="input"
                    required
                  />
                </Field>

                <Field>
                  <Label>Capacidad</Label>
                  <input
                    type="number"
                    min={1}
                    value={form.capacity}
                    onChange={(e) => updateField("capacity", e.target.value)}
                    className="input"
                    required
                  />
                </Field>

                <Field>
                  <Label>Precio base COP</Label>
                  <input
                    type="number"
                    min={1}
                    step="1"
                    value={form.basePriceCop}
                    onChange={(e) => updateField("basePriceCop", e.target.value)}
                    className="input"
                    required
                  />
                </Field>
              </section>

              <Field>
                <Label>Descripción corta</Label>
                <input
                  type="text"
                  value={form.shortDescription}
                  onChange={(e) =>
                    updateField("shortDescription", e.target.value)
                  }
                  className="input"
                />
              </Field>

              <Field>
                <Label>Descripción</Label>
                <textarea
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  className="input min-h-32 resize-y"
                />
              </Field>

              <label className="flex items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => updateField("isActive", e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
                />
                <div>
                  <p className="text-sm font-medium text-neutral-900">
                    Habitación activa
                  </p>
                  <p className="text-xs text-neutral-500">
                    Si está inactiva no debería mostrarse en flujos públicos.
                  </p>
                </div>
              </label>

              {/* Ajuste de Layout: El administrador de imágenes ahora está fuera del label del checkbox */}
              {mode === "edit" && room && (
                <div className="pt-2 border-t border-neutral-100">
                  <RoomImagesManager room={room} />
                  <div className="border-t border-neutral-100 pt-4">
                    <RatePlansManager roomId={room.id} />
                  </div>
                </div>
                
              )}
             
              

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}
            </div>

            {/* Este es tu bloque inferior fijo de botones. Al anular el Enter de arriba, el usuario usará obligatoriamente este submit */}
            <div className="flex items-center justify-end gap-3 border-t border-neutral-200 px-5 py-4 bg-white sticky bottom-0">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
              >
                {submitting
                  ? "Guardando..."
                  : mode === "create"
                  ? "Crear habitación"
                  : "Guardar cambios"}
              </button>
            </div>
          </form>
        </div>
      </aside>
    </>
  );
}

function Field({ children }: { children: React.ReactNode }) {
  return <div className="space-y-1.5">{children}</div>;
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-sm font-medium text-neutral-700">
      {children}
    </label>
  );
}