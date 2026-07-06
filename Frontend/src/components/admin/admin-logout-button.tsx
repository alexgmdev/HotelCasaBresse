'use client';

import { useRouter } from 'next/navigation';

/**
 * Cierra sesión admin borrando la cookie y redirigiendo al login.
 */
export function AdminLogoutButton() {
  const router = useRouter();

  /**
   * Ejecuta logout contra el route handler local.
   */
  async function handleLogout() {
    await fetch('/api/auth/logout', {
      method: 'POST',
    });

    router.replace('/admin/login');
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-xl border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
    >
      Cerrar sesión
    </button>
  );
}