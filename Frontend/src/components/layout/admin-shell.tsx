import { AdminHeader } from "./admin-header";
import { AdminSidebar } from "./admin-sidebar";

type AdminShellProps = {
  children: React.ReactNode;
  currentUser: {
    id: string;
    email: string;
    isSuperAdmin: boolean;
    staffProfileId: string | null;
    permissions: string[];
  };
};

export function AdminShell({ children, currentUser }: AdminShellProps) {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
        <AdminSidebar currentUser={currentUser} />

        <div className="flex min-h-screen flex-col">
          <AdminHeader />
          <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}