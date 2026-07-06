import { dashboardServerApi } from "@/features/dashboard/services/dashboard-server-api";
import { RoomsTableClient } from "@/features/dashboard/components/rooms-table-client";

export default async function RoomsPage() {
  const rooms = await dashboardServerApi.getAdminRooms();

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-neutral-500">
          Inventario
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">
          Habitaciones
        </h1>
        <p className="max-w-3xl text-sm text-neutral-600">
          Administra las habitaciones, capacidad, precio base y estado de publicación.
        </p>
      </header>

      <RoomsTableClient initialRooms={rooms} />
    </div>
  );
}