import { fetcher } from "@/lib/api/fetcher";
import { endpoints } from "@/lib/api/endpoints";
import { DashboardTodayResponse } from "../types/dashboard.types";

/**
 * Consulta la operación del día actual al backend.
 *
 * Retorna:
 * - llegadas de hoy
 * - salidas de hoy
 * - huéspedes alojados
 * - reservas pendientes sin confirmar
 * - mensajes de contacto nuevos
 */
export async function getDashboardToday(): Promise<DashboardTodayResponse> {
  return fetcher<DashboardTodayResponse>(endpoints.dashboard.today);
}