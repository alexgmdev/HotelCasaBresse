/**
 * Header superior del admin.
 *
 * Por ahora es estático.
 * Más adelante puede incluir:
 * - breadcrumb
 * - filtros de fecha
 * - usuario autenticado
 * - botón de logout
 * - acciones rápidas
 */

import { AdminLogoutButton } from "@/components/layout/admin-logout-button";


export function AdminHeader() {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="flex items-center justify-between px-4 py-4 md:px-6 lg:px-8">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            Panel administrativo
          </h1>
          <p className="text-sm text-neutral-500">
            Gestión de reservas, habitaciones y disponibilidad
          </p>
        </div>

        {/* Placeholder de contexto de marca / usuario */}
        
        <AdminLogoutButton />
      </div>
    </header>
  );
}