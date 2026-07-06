import Link from "next/link";

type AdminSidebarProps = {
  currentUser?: {
    id: string;
    email: string;
    isSuperAdmin: boolean;
    staffProfileId: string | null;
    capabilityKeys: string[];
    permissions: string[];
  };
};

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", capability: "dashboard" },
  { href: "/admin/reservations", label: "Reservas", capability: "reservations" },
  { href: "/admin/rooms", label: "Habitaciones", capability: "rooms" },
  { href: "/admin/availability", label: "Disponibilidad", capability: "availability" },
  { href: "/admin/messages", label: "Mensajes", capability: "contact" },
  { href: "/admin/users", label: "Usuarios", capability: "staff" },
  { href: "/admin/staff-profiles", label: "Perfiles", capability: "staff" },
];

export function AdminSidebar({ currentUser }: AdminSidebarProps) {
  if (!currentUser) return null;

  const visibleItems = currentUser.isSuperAdmin
    ? navItems
    : navItems.filter((item) =>
        currentUser.capabilityKeys.includes(item.capability)
      );

  return (
    <aside className="hidden border-r border-neutral-200 bg-white lg:block">
      <div className="flex h-full flex-col">
        <div className="border-b border-neutral-200 px-6 py-5">
          <div className="text-lg font-semibold tracking-tight">Casa Bresse</div>
          <p className="mt-1 text-sm text-neutral-500">Admin Dashboard</p>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {visibleItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-xl px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}