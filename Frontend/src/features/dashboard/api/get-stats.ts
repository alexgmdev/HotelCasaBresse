import { fetcher } from "../../../lib/api/fetcher";
import { endpoints } from "../../../lib/api/endpoints";
import { DashboardStatsResponse } from "../types/dashboard.types";

/**
 * Obtiene estadísticas generales del dashboard para un rango de fechas.
 *
 * from y to deben enviarse como strings ISO.
 */
export async function getDashboardStats(from: string, to: string) {
  const query = new URLSearchParams({ from, to }).toString();

  return fetcher<DashboardStatsResponse>(
    `${endpoints.dashboard.stats}?${query}`
  );
}