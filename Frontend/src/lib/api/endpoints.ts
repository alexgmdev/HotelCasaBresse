/**
 * Mapa centralizado de endpoints.
 *
 * Beneficios:
 * - Evita escribir strings repetidos por toda la app
 * - Facilita cambios futuros de rutas
 * - Hace más mantenible el consumo del backend
 */
export const endpoints = {
  dashboard: {
    stats: "/dashboard/stats",
    today: "/dashboard/today",
    planning: "/dashboard/planning",
  },
  reservations: "/reservations",
  rooms: "/rooms",
  availability: "/availability",
};