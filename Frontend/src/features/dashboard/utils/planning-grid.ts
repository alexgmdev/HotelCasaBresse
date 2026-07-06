import {
  PlanningManualBlock,
  PlanningReservation,
} from "../types/dashboard.types";

/**
 * Convierte una fecha ISO a YYYY-MM-DD.
 *
 * Esto nos ayuda a comparar días sin depender de horas/minutos.
 */
export function toDayKey(value: string) {
  return value.slice(0, 10);
}

/**
 * Calcula cuántos días ocupa una reserva dentro del rango visible del tablero.
 *
 * Ejemplo:
 * - reserva: 10 al 12
 * - ocupa los días 10 y 11
 *
 * checkOut no cuenta como noche ocupada visible.
 */
export function getReservationSpan(
  checkIn: string,
  checkOut: string,
  visibleDays: string[]
) {
  const startKey = toDayKey(checkIn);
  const endKey = toDayKey(checkOut);

  const startIndex = visibleDays.findIndex((day) => toDayKey(day) === startKey);

  const checkoutIndex = visibleDays.findIndex((day) => toDayKey(day) === endKey);

  // Si no encontramos el check-in dentro del rango visible,
  // buscamos el primer día visible que sí esté dentro del rango.
  const safeStartIndex =
    startIndex >= 0
      ? startIndex
      : visibleDays.findIndex((day) => {
          const dayKey = toDayKey(day);
          return dayKey >= startKey && dayKey < endKey;
        });

  if (safeStartIndex < 0) {
    return null;
  }

  /**
   * Si el checkOut no está dentro del rango visible,
   * asumimos que la reserva ocupa hasta el final del tablero.
   */
  const safeEndIndex = checkoutIndex >= 0 ? checkoutIndex : visibleDays.length;

  const span = safeEndIndex - safeStartIndex;

  if (span <= 0) {
    return null;
  }

  return {
    startIndex: safeStartIndex,
    span,
  };
}

/**
 * Revisa si un bloqueo manual cae exactamente sobre un día visible.
 */
export function isManualBlockOnDay(
  block: PlanningManualBlock,
  day: string
): boolean {
  return toDayKey(block.date) === toDayKey(day);
}

/**
 * Devuelve una clase visual según el estado de la reserva.
 */
export function getReservationStatusStyles(status: PlanningReservation["status"]) {
  const styles: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800 border-amber-200",
    CONFIRMED: "bg-green-100 text-green-800 border-green-200",
    PAID: "bg-emerald-100 text-emerald-800 border-emerald-200",
    CANCELLED: "bg-red-100 text-red-800 border-red-200",
  };

  return styles[status] ?? "bg-neutral-100 text-neutral-700 border-neutral-200";
}