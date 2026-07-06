import { DashboardStatsResponse } from "../types/dashboard.types";
import { formatCurrencyCop } from "@/lib/formatters";

/**
 * Props del componente de cards.
 *
 * Recibe directamente la respuesta del endpoint /dashboard/stats.
 */
type StatsCardsProps = {
  stats: DashboardStatsResponse;
};

/**
 * Componente presentacional para mostrar KPIs principales del dashboard.
 *
 * Responsabilidades:
 * - mostrar métricas clave
 * - no hacer fetch
 * - no manejar estado
 *
 * Este componente solo recibe data y la renderiza.
 */
export function StatsCards({ stats }: StatsCardsProps) {
  /**
   * Armamos una lista de métricas para evitar repetir mucho JSX.
   * Cada objeto representa una card del dashboard.
   */
  const items = [
    {   
      title: "Ocupación hoy",
      value: `${stats.inventory.occupancyRate.toFixed(2)}%`,
      helper: `${stats.inventory.occupiedRoomsToday} de ${stats.inventory.totalRooms} habitaciones`,
    },
    {
      title: "Reservas activas",
      value: stats.reservations.activeReservations.toString(),
      helper: "Reservas vigentes en el rango consultado",
    },
    {
      title: "Check-ins hoy",
      value: stats.reservations.checkInsToday.toString(),
      helper: "Llegadas programadas para hoy",
    },
    {
      title: "Check-outs hoy",
      value: stats.reservations.checkOutsToday.toString(),
      helper: "Salidas programadas para hoy",
    },
    {
      title: "Ingresos reservados",
      value: formatCurrencyCop(stats.revenue.totalReservedRevenue),
      helper: "Suma total del rango consultado",
    },
    {
      title: "ADR estimado",
      value: formatCurrencyCop(stats.revenue.averageDailyRate),
      helper: "Tarifa diaria promedio estimada",
    },
    {
      title: "Noches reservadas",
      value: stats.revenue.totalRoomNights.toString(),
      helper: "Total de room nights del rango",
    },
    {
      title: "Bloqueos manuales",
      value: stats.inventory.blockedDatesCount.toString(),
      helper: "Fechas bloqueadas manualmente",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <article
          key={item.title}
          className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
        >
          <p className="text-sm text-neutral-500">{item.title}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight">
            {item.value}
          </p>
          <p className="mt-2 text-sm text-neutral-500">{item.helper}</p>
        </article>
      ))}
    </div>
  );

  
}

/**
 * Datos de una reserva incluida en el panel de hoy.
 * Aplica para arrivals, departures e inHouse.
 */
export type TodayReservation = {
  id: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  room: {
    id: string;
    name: string;
    slug: string;
  };
  status: string;
  paymentStatus: string;
};

/**
 * Reserva pendiente en el panel de hoy.
 * Igual a TodayReservation pero incluye createdAt.
 */
export type PendingReservation = TodayReservation & {
  createdAt: string;
};

/**
 * Mensaje de contacto nuevo.
 */
export type NewContactRequest = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
};

/**
 * Respuesta completa del endpoint GET /dashboard/today
 */
export type DashboardTodayResponse = {
  today: {
    date: string;
  };
  summary: {
    arrivalsCount: number;
    departuresCount: number;
    inHouseCount: number;
    pendingReservationsCount: number;
    newContactRequestsCount: number;
  };
  arrivals: TodayReservation[];
  departures: TodayReservation[];
  inHouse: TodayReservation[];
  pendingReservations: PendingReservation[];
  newContactRequests: NewContactRequest[];
};