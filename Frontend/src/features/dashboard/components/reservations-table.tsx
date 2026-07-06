import { ReservationListItem } from "../types/dashboard.types";
import { formatCurrencyCop, formatShortDate } from "@/lib/formatters";

type ReservationsTableProps = {
  reservations: ReservationListItem[];
  refreshing?: boolean;
  onViewReservation: (reservation: ReservationListItem) => void;
};

export function ReservationsTable({
  reservations,
  refreshing = false,
  onViewReservation,
}: ReservationsTableProps) {
  if (reservations.length === 0) {
    return (
      <div className="px-5 py-10">
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-8 text-center">
          <h3 className="text-base font-semibold text-neutral-800">
            No se encontraron reservas
          </h3>
          <p className="mt-2 text-sm text-neutral-500">
            Ajusta la búsqueda o los filtros para ver otros resultados.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto relative">
      {refreshing && (
        <div className="absolute top-0 left-0 right-0 bg-neutral-50/80 px-5 py-1.5 text-xs font-medium text-neutral-500 border-b border-neutral-100 z-10 animate-pulse">
          Actualizando información...
        </div>
      )}
      
      <table className="min-w-full text-sm text-left text-neutral-600">
        <thead className="bg-neutral-50 text-xs font-semibold uppercase tracking-wider text-neutral-500 border-b border-neutral-200">
          <tr>
            <th className="px-6 py-3.5">Huésped</th>
            <th className="px-6 py-3.5">Habitación</th>
            <th className="px-6 py-3.5">Check-In</th>
            <th className="px-6 py-3.5">Check-Out</th>
            <th className="px-6 py-3.5">Estado</th>
            <th className="px-6 py-3.5">Pago</th>
            <th className="px-6 py-3.5 text-right">Total</th>
            <th className="px-6 py-3.5 text-center">Acciones</th>
          </tr>
        </thead>
        
        <tbody className="divide-y divide-neutral-200 bg-white">
          {reservations.map((reservation) => (
            <tr 
              key={reservation.id} 
              className="hover:bg-neutral-50 transition-colors group"
            >
              <td className="px-6 py-4">
                <div className="font-medium text-neutral-900">
                  {reservation.guestFirstName} {reservation.guestLastName}
                </div>
                <div className="text-xs text-neutral-400 mt-0.5">
                  {reservation.guestEmail}
                </div>
              </td>
              
              <td className="px-6 py-4 font-medium text-neutral-800">
                {reservation.room?.name ?? "N/A"}
              </td>
              
              <td className="px-6 py-4 text-neutral-700 whitespace-nowrap">
                {formatShortDate(reservation.checkIn)}
              </td>
              
              <td className="px-6 py-4 text-neutral-700 whitespace-nowrap">
                {formatShortDate(reservation.checkOut)}
              </td>
              
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={reservation.status} />
              </td>
              
              <td className="px-6 py-4 whitespace-nowrap">
                <PaymentBadge paymentStatus={reservation.paymentStatus} />
              </td>
              
              <td className="px-6 py-4 text-right font-medium text-neutral-900 whitespace-nowrap">
                {formatCurrencyCop(Number(reservation.totalCop))}
              </td>
              
              <td className="px-6 py-4 text-center whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => onViewReservation(reservation)}
                  className="rounded-xl border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition bg-white hover:bg-neutral-100 group-hover:border-neutral-300"
                >
                  Ver detalle
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status?.toUpperCase() ?? "PENDING";

  const map: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-800 border border-amber-200",
    CONFIRMED: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    CHECKED_IN: "bg-sky-50 text-sky-800 border border-sky-200",
    CHECKED_OUT: "bg-neutral-100 text-neutral-700 border border-neutral-200",
    CANCELLED: "bg-rose-50 text-rose-800 border border-rose-200",
    NO_SHOW: "bg-stone-100 text-stone-700 border border-stone-200",
    PAID: "bg-emerald-50 text-emerald-800 border border-emerald-200",
  };

  const labels: Record<string, string> = {
    PENDING: "Pendiente",
    CONFIRMED: "Confirmada",
    CHECKED_IN: "Check-in",
    CHECKED_OUT: "Check-out",
    CANCELLED: "Cancelada",
    NO_SHOW: "No show",
    PAID: "Pagada",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
        map[normalized] ??
        "bg-neutral-100 text-neutral-700 border border-neutral-200"
      }`}
    >
      {labels[normalized] ?? status}
    </span>
  );
}

function PaymentBadge({ paymentStatus }: { paymentStatus: string }) {
  const normalized = paymentStatus?.toUpperCase() ?? "PENDING";

  const map: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-800 border border-amber-200",
    UNPAID: "bg-rose-50 text-rose-800 border border-rose-200",
    PARTIAL: "bg-amber-50 text-amber-800 border border-amber-200",
    PAID: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    REFUNDED: "bg-slate-100 text-slate-700 border border-slate-200",
  };

  const labels: Record<string, string> = {
    PENDING: "Pendiente",
    UNPAID: "No pagada",
    PARTIAL: "Parcial",
    PAID: "Pagada",
    REFUNDED: "Reembolsada",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
        map[normalized] ??
        "bg-neutral-100 text-neutral-700 border border-neutral-200"
      }`}
    >
      {labels[normalized] ?? paymentStatus}
    </span>
  );
}