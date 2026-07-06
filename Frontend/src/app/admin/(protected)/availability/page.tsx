import { dashboardServerApi } from "@/features/dashboard/services/dashboard-server-api";
import { AvailabilityClient } from "@/features/dashboard/components/availability-client";

export default async function AvailabilityPage() {
  const rooms = await dashboardServerApi.getAdminRooms();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-neutral-900">
          Disponibilidad
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Bloquea fechas o asigna precios especiales por habitación.
        </p>
      </header>

      <AvailabilityClient rooms={rooms} />
    </div>
  );
}