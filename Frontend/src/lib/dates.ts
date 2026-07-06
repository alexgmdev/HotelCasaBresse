/**
 * Convierte una fecha a ISO sin alterar el objeto original.
 */
export function toIsoDate(date: Date) {
  return new Date(date).toISOString();
}

/**
 * Suma o resta días a una fecha y devuelve una nueva instancia.
 */
export function addDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + amount);
  return next;
}

/**
 * Devuelve el primer día del mes actual en UTC.
 *
 * Lo usamos como fallback inicial del dashboard.
 */
export function getStartOfCurrentMonthUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

/**
 * Convierte search params a número seguro dentro de un set permitido.
 */
export function parseAllowedDays(value?: string) {
  const allowed = [7, 14, 30];

  if (!value) return 14;

  const parsed = Number(value);

  return allowed.includes(parsed) ? parsed : 14;
}