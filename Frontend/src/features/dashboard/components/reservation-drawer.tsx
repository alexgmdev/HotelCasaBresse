"use client";

import { PlanningReservation } from "../types/dashboard.types";
import { formatCurrencyCop, formatShortDate } from "@/lib/formatters";

type ReservationDrawerProps = {
  open: boolean;
  onClose: () => void;
  reservation: (PlanningReservation & { roomName: string }) | null;
};

/**
 * Drawer lateral simple para mostrar el detalle de una reserva.
 *
 * Responsabilidades:
 * - abrir/cerrar visualmente
 * - mostrar información de la reserva seleccionada
 *
 * No hace fetch ni maneja estado global.
 */
export function ReservationDrawer({
  open,
  onClose,
  reservation,
}: ReservationDrawerProps) {
  return (
    <>
      {/* Overlay oscuro detrás del panel */}
      {open && (
        <button
          aria-label="Cerrar detalle de reserva"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/30"
        />
      )}

      {/* Panel lateral derecho */}
      <aside
        className={`
          fixed right-0 top-0 z-50 h-screen w-full max-w-md border-l border-neutral-200 bg-white shadow-2xl transition-transform duration-300
          ${open ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
            <div>
              <h3 className="text-base font-semibold">Detalle de reserva</h3>
              <p className="mt-0.5 text-sm text-neutral-500">
                Información rápida desde el planning board
              </p>
            </div>

            <button
              onClick={onClose}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600 transition hover:bg-neutral-100"
            >
              Cerrar
            </button>
          </div>

          {/* Cuerpo */}
          <div className="flex-1 overflow-y-auto px-5 py-5">
            {!reservation ? (
              <p className="text-sm text-neutral-500">
                Selecciona una reserva para ver el detalle.
              </p>
            ) : (
              <div className="space-y-6">
                {/* Bloque principal */}
                <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                  <p className="text-sm text-neutral-500">Huésped</p>
                  <p className="mt-1 text-lg font-semibold text-neutral-900">
                    {reservation.guestName}
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    {reservation.guests} huéspedes
                  </p>
                </section>

                {/* Datos de reserva */}
                <section className="space-y-3">
                  <DetailRow label="Habitación" value={reservation.roomName} />
                  <DetailRow
                    label="Check-in"
                    value={formatShortDate(reservation.checkIn)}
                  />
                  <DetailRow
                    label="Check-out"
                    value={formatShortDate(reservation.checkOut)}
                  />
                  <DetailRow label="Estado" value={reservation.status} />
                  <DetailRow
                    label="Pago"
                    value={reservation.paymentStatus}
                  />
                  <DetailRow
                    label="Total"
                    value={formatCurrencyCop(Number(reservation.totalCop))}
                  />
                </section>

                {/* Nota de futura expansión */}
                <section className="rounded-2xl border border-dashed border-neutral-300 bg-white p-4">
                  <p className="text-sm font-medium text-neutral-800">
                    Próximas acciones
                  </p>
                  <p className="mt-2 text-sm text-neutral-500">
                    Aquí luego podremos agregar acciones como confirmar, marcar
                    pagada, cancelar o abrir la reserva completa.
                  </p>
                </section>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

/**
 * Fila simple reutilizable para mostrar label + value.
 */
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
      <span className="text-sm font-medium text-neutral-900 text-right">
        {value}
      </span>
    </div>
  );
}