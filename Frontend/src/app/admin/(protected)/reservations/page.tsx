import { dashboardServerApi } from "@/features/dashboard/services/dashboard-server-api";
import { ReservationsTableClient } from "@/features/dashboard/components/reservations-table-client";

export default async function ReservationsPage() {
  const [reservations, rooms] = await Promise.all([
    dashboardServerApi.getReservations(),
    dashboardServerApi.getRoomsForReservation(),
  ]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-neutral-500">
          Operación
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">
          Reservas
        </h1>
        <p className="max-w-3xl text-sm text-neutral-600">
          Vista operativa para revisar, crear y actualizar reservas.
        </p>
      </header>

      <ReservationsTableClient
        initialReservations={reservations}
        rooms={rooms}
      />
    </div>
  );
}