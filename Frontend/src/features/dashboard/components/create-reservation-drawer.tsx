"use client";

import { useMemo, useState } from "react";
import {
  CreateReservationPayload,
  RoomOption,
} from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";
import { toast } from "sonner";

type CreateReservationDrawerProps = {
  open: boolean;
  rooms: RoomOption[];
  onClose: () => void;
  onCreated: (createdId?: string) => void | Promise<void>;
};

const INITIAL_FORM: CreateReservationPayload = {
  roomId: "",
  checkIn: "",
  checkOut: "",
  adults: 1,
  childrenFree: 0,
  childrenPaid: 0,
  guestFirstName: "",
  guestLastName: "",
  guestEmail: "",
  guestPhone: "",
  guestPhonePrefix: "",
  nationality: "",
  documentType: "",
  documentNumber: "",
  notes: "",
};

export function CreateReservationDrawer({
  open,
  rooms,
  onClose,
  onCreated,
}: CreateReservationDrawerProps) {
  const [form, setForm] = useState<CreateReservationPayload>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.id === form.roomId) ?? null,
    [rooms, form.roomId]
  );

  const totalGuests =
    (form.adults ?? 0) +
    (form.childrenFree ?? 0) +
    (form.childrenPaid ?? 0);

  if (!open) return null;

  function updateField<K extends keyof CreateReservationPayload>(
    key: K,
    value: CreateReservationPayload[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function handleClose() {
    if (submitting) return;
    setError(null);
    setForm(INITIAL_FORM);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!form.roomId) {
      setError("Selecciona una habitación.");
      return;
    }

    if (!form.checkIn || !form.checkOut) {
      setError("Debes seleccionar check-in y check-out.");
      return;
    }

    if (new Date(form.checkIn) >= new Date(form.checkOut)) {
      setError("La fecha de salida debe ser mayor a la de entrada.");
      return;
    }

    if (totalGuests <= 0) {
      setError("Debe haber al menos un huésped.");
      return;
    }

    const maxAllowedCapacity =
      selectedRoom?.maxCapacity ?? selectedRoom?.capacity ?? 0;

    if (selectedRoom && totalGuests > maxAllowedCapacity) {
      setError(
        `La cantidad de huéspedes supera la capacidad máxima de la habitación (${maxAllowedCapacity}).`
      );
      return;
    }

    try {
      setSubmitting(true);

      const created = await dashboardApi.createReservation({
        roomId: form.roomId,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        adults: form.adults,
        childrenFree: form.childrenFree || 0,
        childrenPaid: form.childrenPaid || 0,
        guestFirstName: form.guestFirstName.trim(),
        guestLastName: form.guestLastName.trim(),
        guestEmail: form.guestEmail.trim(),
        guestPhone: form.guestPhone.trim(),
        guestPhonePrefix: form.guestPhonePrefix?.trim() || undefined,
        nationality: form.nationality?.trim() || undefined,
        documentType: form.documentType?.trim() || undefined,
        documentNumber: form.documentNumber?.trim() || undefined,
        notes: form.notes?.trim() || undefined,
      });

      setForm(INITIAL_FORM);
      await onCreated(created.id);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "No se pudo crear la reserva.";

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        aria-label="Cerrar formulario de nueva reserva"
        onClick={handleClose}
        className="fixed inset-0 z-40 bg-black/30"
      />

      <aside className="fixed right-0 top-0 z-50 h-screen w-full max-w-xl border-l border-neutral-200 bg-white shadow-2xl">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
            <div>
              <h3 className="text-base font-semibold text-neutral-900">
                Nueva reserva
              </h3>
              <p className="mt-0.5 text-sm text-neutral-500">
                Registro rápido desde el panel admin
              </p>
            </div>

            <button
              onClick={handleClose}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600 transition hover:bg-neutral-100"
            >
              Cerrar
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex h-full flex-col">
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              <section className="grid gap-4 md:grid-cols-2">
                <Field>
                  <Label>Habitación</Label>
                  <select
                    value={form.roomId}
                    onChange={(e) => updateField("roomId", e.target.value)}
                    className="input"
                    required
                  >
                    <option value="">Selecciona una habitación</option>
                    {rooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name} · Base {room.capacity}
                        {typeof room.maxCapacity !== "undefined"
                          ? ` · Máx. ${room.maxCapacity}`
                          : ""}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field>
                  <Label>Adultos</Label>
                  <input
                    type="number"
                    min={1}
                    value={form.adults}
                    onChange={(e) =>
                      updateField("adults", Number(e.target.value))
                    }
                    className="input"
                    required
                  />
                </Field>

                <Field>
                  <Label>Niños gratis</Label>
                  <input
                    type="number"
                    min={0}
                    value={form.childrenFree ?? 0}
                    onChange={(e) =>
                      updateField("childrenFree", Number(e.target.value))
                    }
                    className="input"
                  />
                </Field>

                <Field>
                  <Label>Niños pagos</Label>
                  <input
                    type="number"
                    min={0}
                    value={form.childrenPaid ?? 0}
                    onChange={(e) =>
                      updateField("childrenPaid", Number(e.target.value))
                    }
                    className="input"
                  />
                </Field>

                <Field>
                  <Label>Check-in</Label>
                  <input
                    type="date"
                    value={form.checkIn}
                    onChange={(e) => updateField("checkIn", e.target.value)}
                    className="input"
                    required
                  />
                </Field>

                <Field>
                  <Label>Check-out</Label>
                  <input
                    type="date"
                    value={form.checkOut}
                    onChange={(e) => updateField("checkOut", e.target.value)}
                    className="input"
                    required
                  />
                </Field>
              </section>

              {selectedRoom && (
                <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                  <p className="text-sm font-medium text-neutral-900">
                    Habitación seleccionada
                  </p>
                  <p className="mt-1 text-sm text-neutral-600">
                    {selectedRoom.name} · capacidad base {selectedRoom.capacity}
                    {typeof selectedRoom.maxCapacity !== "undefined"
                      ? ` · capacidad máxima ${selectedRoom.maxCapacity}`
                      : ""}
                  </p>
                  <p className="mt-1 text-sm text-neutral-600">
                    Total de huéspedes: {totalGuests}
                  </p>
                </section>
              )}

              <section className="grid gap-4 md:grid-cols-2">
                <Field>
                  <Label>Nombre</Label>
                  <input
                    type="text"
                    value={form.guestFirstName}
                    onChange={(e) =>
                      updateField("guestFirstName", e.target.value)
                    }
                    className="input"
                    required
                  />
                </Field>

                <Field>
                  <Label>Apellido</Label>
                  <input
                    type="text"
                    value={form.guestLastName}
                    onChange={(e) =>
                      updateField("guestLastName", e.target.value)
                    }
                    className="input"
                    required
                  />
                </Field>

                <Field>
                  <Label>Email</Label>
                  <input
                    type="email"
                    value={form.guestEmail}
                    onChange={(e) =>
                      updateField("guestEmail", e.target.value)
                    }
                    className="input"
                    required
                  />
                </Field>

                <Field>
                  <Label>Prefijo teléfono</Label>
                  <input
                    type="text"
                    value={form.guestPhonePrefix ?? ""}
                    onChange={(e) =>
                      updateField("guestPhonePrefix", e.target.value)
                    }
                    className="input"
                    placeholder="+57"
                  />
                </Field>

                <Field>
                  <Label>Teléfono</Label>
                  <input
                    type="text"
                    value={form.guestPhone}
                    onChange={(e) =>
                      updateField("guestPhone", e.target.value)
                    }
                    className="input"
                    required
                  />
                </Field>

                <Field>
                  <Label>Nacionalidad</Label>
                  <input
                    type="text"
                    value={form.nationality ?? ""}
                    onChange={(e) =>
                      updateField("nationality", e.target.value)
                    }
                    className="input"
                    placeholder="CO / FOREIGN"
                  />
                </Field>

                <Field>
                  <Label>Tipo de documento</Label>
                  <input
                    type="text"
                    value={form.documentType ?? ""}
                    onChange={(e) =>
                      updateField("documentType", e.target.value)
                    }
                    className="input"
                    placeholder="CC, PASSPORT..."
                  />
                </Field>

                <Field>
                  <Label>Número de documento</Label>
                  <input
                    type="text"
                    value={form.documentNumber ?? ""}
                    onChange={(e) =>
                      updateField("documentNumber", e.target.value)
                    }
                    className="input"
                  />
                </Field>
              </section>

              <Field>
                <Label>Notas</Label>
                <textarea
                  value={form.notes ?? ""}
                  onChange={(e) => updateField("notes", e.target.value)}
                  className="input min-h-28 resize-y"
                />
              </Field>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-neutral-200 px-5 py-4">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
              >
                {submitting ? "Guardando..." : "Crear reserva"}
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
  return <label className="text-sm font-medium text-neutral-700">{children}</label>;
}