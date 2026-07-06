/** URL base del backend NestJS. */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';

/**
 * Wrapper mínimo para requests al backend.
 */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const errorBody = await safeReadJson(response);
    const message =
      errorBody?.message ??
      errorBody?.error ??
      'Request failed';

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

/**
 * Intenta leer JSON sin romper si la respuesta no lo contiene.
 */
async function safeReadJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}