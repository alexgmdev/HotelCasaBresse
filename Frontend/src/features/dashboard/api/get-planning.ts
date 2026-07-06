import { fetcher } from "@/lib/api/fetcher";
import { endpoints } from "@/lib/api/endpoints";
import { DashboardPlanningResponse } from "../types/dashboard.types";

/**
 * Obtiene la data del planning board para un rango de fechas.
 *
 * Este endpoint retorna:
 * - días visibles
 * - habitaciones
 * - reservas por habitación
 * - bloqueos manuales
 */
export async function getDashboardPlanning(
  from: string,
  to: string
): Promise<DashboardPlanningResponse> {
  const query = new URLSearchParams({ from, to }).toString();

  return fetcher<DashboardPlanningResponse>(
    `${endpoints.dashboard.planning}?${query}`
  );
}