import { cookies } from 'next/headers';

/** Nombre único de la cookie de autenticación del dashboard admin. */
export const ADMIN_AUTH_COOKIE = 'admin_access_token';

/**
 * Devuelve el token JWT actual desde cookies del servidor.
 */
export async function getAdminAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_AUTH_COOKIE)?.value ?? null;
}