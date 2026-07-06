import { dashboardServerApi } from "@/features/dashboard/services/dashboard-server-api";
import { dashboardApi } from "@/features/dashboard/services/dashboard-api";
import { StaffProfilesClient } from "@/features/dashboard/components/staff-profiles-client";

export default async function StaffProfilesPage() {
  const [profiles, permissions, capabilities] = await Promise.all([
    dashboardServerApi.getStaffProfiles(),
    dashboardServerApi.getAllPermissions(),
    dashboardServerApi.getCapabilities(),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-neutral-900">
          Perfiles de staff
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Define perfiles con permisos específicos y asígnalos a usuarios.
        </p>
      </header>

      <StaffProfilesClient
        initialProfiles={profiles}
        allPermissions={permissions}
        capabilities={capabilities}
      />
    </div>
  );
}