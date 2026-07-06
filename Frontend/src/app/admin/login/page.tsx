'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getDefaultAdminRoute } from '@/lib/admin-permissions';

type LoginFormState = {
  email: string;
  password: string;
};

/**
 * Página de acceso para administradores del dashboard.
 */
export default function AdminLoginPage() {
  const router = useRouter();

  const [form, setForm] = useState<LoginFormState>({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /**
   * Actualiza campos del formulario de login.
   */
  function updateField<K extends keyof LoginFormState>(
    key: K,
    value: LoginFormState[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  /**
   * Envía credenciales al route handler del frontend y redirige
   * según permisos del usuario autenticado.
   */
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const data = (await response.json()) as {
        message?: string;
        user?: {
          id: string;
          email: string;
          isSuperAdmin: boolean;
          staffProfileId: string | null;
          permissions: string[];
        };
      };

      if (!response.ok) {
        throw new Error(data.message ?? 'Invalid login');
      }

      const nextRoute = data.user
        ? getDefaultAdminRoute(data.user)
        : '/admin/dashboard';

      router.replace(nextRoute);
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to login right now',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-100 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-neutral-500">
            Hotel Casa Bresse
          </p>
          <h1 className="text-2xl font-semibold text-neutral-900">
            Acceso admin
          </h1>
          <p className="text-sm text-neutral-600">
            Inicia sesión para entrar al dashboard operativo.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="text-sm font-medium text-neutral-700"
            >
              Correo
            </label>
            <input
              id="email"
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="admin@hotelcasabresse.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="text-sm font-medium text-neutral-700"
            >
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              className="input"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="********"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
          >
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      </section>
    </main>
  );
}