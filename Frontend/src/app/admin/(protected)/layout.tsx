import { redirect } from "next/navigation";
import { AdminShell } from "@/components/layout/admin-shell";
import { dashboardServerApi } from "@/features/dashboard/services/dashboard-server-api";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    const currentUser = await dashboardServerApi.getMe();

    return (
      <AdminShell currentUser={currentUser}>
        {children}
      </AdminShell>
    );
  } catch {
    redirect("/admin/login");
  }
}