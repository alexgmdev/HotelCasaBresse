import { env } from "../../lib/env";

/**
 * Wrapper genérico sobre fetch.
 *
 * Qué resuelve:
 * - concatena la base URL automáticamente
 * - pone headers por defecto
 * - evita cache para datos administrativos en tiempo real
 * - lanza error si la respuesta HTTP falla
 *
 * <T> permite tipar la respuesta esperada.
 */
export async function fetcher<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${env.apiUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  // Si el backend responde 4xx/5xx, lanzamos error explícito
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(errorBody || "Request failed");
  }

  // Retornamos la respuesta parseada y tipada
  return response.json();
}