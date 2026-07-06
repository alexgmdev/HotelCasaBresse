/**
 * Configuración de variables públicas del frontend.
 *
 * NEXT_PUBLIC_API_URL será la base del backend NestJS.
 * Si no existe, usamos localhost como fallback para desarrollo.
 */
export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1",
};