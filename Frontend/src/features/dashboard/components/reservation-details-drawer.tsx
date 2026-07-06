"use client";

import { useMemo, useState } from "react";
import { ReservationListItem } from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";
import { formatCurrencyCop, formatShortDate } from "@/lib/formatters";
import { toast } from "sonner";

type ReservationDetailsDrawerProps = {
  open: boolean;
  reservation: ReservationListItem | null;
  onClose: () => void;
  onReservationUpdated: (reservation: ReservationListItem) => void;
};

export function ReservationDetailsDrawer({
  open,
  reservation,
  onClose,
  onReservationUpdated,
}: ReservationDetailsDrawerProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizedStatus = reservation?.status?.toUpperCase() ?? "";

  const allowedActions = useMemo(() => {
    switch (normalizedStatus) {
      case "PENDING":
        return {
          canConfirm: true,
          canCheckIn: false,
          canCheckOut: false,
          canCancel: true,
        };

      case "CONFIRMED":
      case "PAID":
        return {
          canConfirm: false,
          canCheckIn: true,
          canCheckOut: false,
          canCancel: true,
        };

      case "CHECKED_IN":
        return {
          canConfirm: false,
          canCheckIn: false,
          canCheckOut: true,
          canCancel: false,
        };

      case "CHECKED_OUT":
      case "CANCELLED":
      case "NO_SHOW":
      default:
        return {
          canConfirm: false,
          canCheckIn: false,
          canCheckOut: false,
          canCancel: false,
        };
    }
  }, [normalizedStatus]);

  const guestPhoneDisplay = useMemo(() => {
    if (!reservation) return "-";
    return [reservation.guestPhonePrefix, reservation.guestPhone]
      .filter(Boolean)
      .join(" ")
      .trim();
  }, [reservation]);

  if (!open) return null;

  async function handleStatusChange(status: string) {
    if (!reservation) return;

    try {
      setSubmitting(true);
      setError(null);

      const updated = await dashboardApi.updateReservationStatus(
        reservation.id,
        status
      );

      onReservationUpdated(updated);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el estado.";

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel() {
    if (!reservation) return;

    try {
      setSubmitting(true);
      setError(null);

      const updated = await dashboardApi.cancelReservation(reservation.id);
      onReservationUpdated(updated);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "No se pudo cancelar la reserva.";

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        aria-label="Cerrar detalle de reserva"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/30"
      />

      <aside className="fixed right-0 top-0 z-50 h-screen w-full max-w-md border-l border-neutral-200 bg-white shadow-2xl">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
            <div>
              <h3 className="text-base font-semibold text-neutral-900">
                Detalle de reserva
              </h3>
              <p className="mt-0.5 text-sm text-neutral-500">
                Gestión rápida desde el listado
              </p>
            </div>

            <button
              onClick={onClose}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600 transition hover:bg-neutral-100"
            >
              Cerrar
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5">
            {!reservation ? null : (
              <div className="space-y-6">
                <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                  <p className="text-sm text-neutral-500">Huésped</p>
                  <p className="mt-1 text-lg font-semibold text-neutral-900">
                    {reservation.guestFirstName} {reservation.guestLastName}
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    {reservation.guestEmail || "-"}
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    {guestPhoneDisplay || "-"}
                  </p>
                </section>

                <section className="space-y-3">
                  <DetailRow
                    label="Habitación"
                    value={reservation.room?.name ?? "Sin habitación"}
                  />
                  <DetailRow
                    label="Check-in"
                    value={formatShortDate(reservation.checkIn)}
                  />
                  <DetailRow
                    label="Check-out"
                    value={formatShortDate(reservation.checkOut)}
                  />
                  <DetailRow label="Noches" value={String(reservation.nights)} />
                  <DetailRow
                    label="Adultos"
                    value={String(reservation.adults ?? 0)}
                  />
                  <DetailRow
                    label="Niños gratis"
                    value={String(reservation.childrenFree ?? 0)}
                  />
                  <DetailRow
                    label="Niños pagos"
                    value={String(reservation.childrenPaid ?? 0)}
                  />
                  <DetailRow
                    label="Huéspedes"
                    value={String(reservation.guests ?? 0)}
                  />
                  <DetailRow label="Estado" value={reservation.status} />
                  <DetailRow label="Pago" value={reservation.paymentStatus} />
                  <DetailRow
                    label="Nacionalidad"
                    value={reservation.nationality || "-"}
                  />
                  <DetailRow
                    label="Tipo documento"
                    value={reservation.documentType || "-"}
                  />
                  <DetailRow
                    label="Documento"
                    value={reservation.documentNumber || "-"}
                  />
                  <DetailRow
                    label="Total"
                    value={formatCurrencyCop(Number(reservation.totalCop ?? 0))}
                  />
                </section>

                <section className="rounded-2xl border border-neutral-200 bg-white p-4">
                  <h4 className="text-sm font-semibold text-neutral-900">
                    Notas
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">
                    {reservation.notes?.trim() || "Sin notas registradas."}
                  </p>
                </section>

                <section className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-4">
                  <h4 className="text-sm font-semibold text-neutral-900">
                    Acciones disponibles
                  </h4>

                  <div className="flex flex-wrap gap-2">
                    {allowedActions.canConfirm && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleStatusChange("CONFIRMED")}
                        className="rounded-xl bg-neutral-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
                      >
                        Confirmar
                      </button>
                    )}

                    {allowedActions.canCheckIn && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleStatusChange("CHECKED_IN")}
                        className="rounded-xl border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
                      >
                        Check-in
                      </button>
                    )}

                    {allowedActions.canCheckOut && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleStatusChange("CHECKED_OUT")}
                        className="rounded-xl border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
                      >
                        Check-out
                      </button>
                    )}

                    {allowedActions.canCancel && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleCancel}
                        className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>

                  {!allowedActions.canConfirm &&
                    !allowedActions.canCheckIn &&
                    !allowedActions.canCheckOut &&
                    !allowedActions.canCancel && (
                      <p className="text-sm text-neutral-500">
                        Esta reserva no tiene acciones operativas disponibles en
                        su estado actual.
                      </p>
                    )}

                  {error && (
                    <p className="text-sm text-rose-600">{error}</p>
                  )}
                </section>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-neutral-100 py-2">
      <span className="text-sm text-neutral-500">{label}</span>
      <span className="text-right text-sm font-medium text-neutral-900">
        {value}
      </span>
    </div>
  );
}