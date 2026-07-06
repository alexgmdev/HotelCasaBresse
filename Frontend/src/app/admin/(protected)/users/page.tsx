import { dashboardServerApi } from "@/features/dashboard/services/dashboard-server-api";
import { UsersClient } from "@/features/dashboard/components/users-client";

export default async function UsersPage() {
  const [users, profiles] = await Promise.all([
    dashboardServerApi.getUsers(),
    dashboardServerApi.getStaffProfiles(),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-neutral-900">Usuarios</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Gestiona los usuarios con acceso al dashboard.
        </p>
      </header>
      <UsersClient initialUsers={users} profiles={profiles} />
    </div>
  );
}