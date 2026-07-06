/**
 * Tipo genérico para errores del backend.
 *
 * Más adelante puedes ampliarlo según el formato real
 * de errores que retorne NestJS.
 */
export type ApiError = {
  message: string;
  statusCode?: number;
  error?: string;
};