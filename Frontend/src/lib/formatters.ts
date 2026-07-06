/**
 * Formatea un número a moneda COP.
 *
 * Útil para:
 * - ingresos
 * - ADR
 * - precios de habitación
 * - totales de reserva
 */
export function formatCurrencyCop(value: number) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Formatea una fecha ISO a formato corto legible en español (Colombia).
 *
 * Ejemplo:
 * 2026-06-01T00:00:00.000Z -> 1 jun 2026
 */
export function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
  }).format(new Date(value));
}