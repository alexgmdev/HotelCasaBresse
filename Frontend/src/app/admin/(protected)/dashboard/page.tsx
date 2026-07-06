import { StatsCards } from "@/features/dashboard/components/stats-cards";
import { TodayPanel } from "@/features/dashboard/components/today-panel";
import { PlanningBoard } from "@/features/dashboard/components/planning-board";
import { dashboardServerApi } from "@/features/dashboard/services/dashboard-server-api";
import { ErrorState } from "@/components/shared/error-state";
import { addDays, getStartOfCurrentMonthUtc, parseAllowedDays } from "@/lib/dates";

type DashboardPageProps = {
  searchParams?: Promise<{
    from?: string;
    days?: string;
  }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const params = (await searchParams) ?? {};

  const days = parseAllowedDays(params.days);

  const initialFrom = params.from
    ? new Date(params.from)
    : getStartOfCurrentMonthUtc();

  const from = initialFrom;
  const to = addDays(from, days);

  const [statsResult, todayResult, planningResult] = await Promise.allSettled([
    dashboardServerApi.getStats(from.toISOString(), to.toISOString()),
    dashboardServerApi.getToday(),
    dashboardServerApi.getPlanning(from.toISOString(), to.toISOString()),
  ]);

  if (statsResult.status === "rejected") {
    console.error("dashboard stats error:", statsResult.reason);
  }

  if (todayResult.status === "rejected") {
    console.error("dashboard today error:", todayResult.reason);
  }

  if (planningResult.status === "rejected") {
    console.error("dashboard planning error:", planningResult.reason);
  }

  const stats = statsResult.status === "fulfilled" ? statsResult.value : null;
  const today = todayResult.status === "fulfilled" ? todayResult.value : null;
  const planning =
    planningResult.status === "fulfilled" ? planningResult.value : null;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Dashboard</h2>
        <p className="text-sm text-neutral-500">
          Vista general de la operación del hotel.
        </p>
      </div>

      {stats ? (
        <StatsCards stats={stats} />
      ) : (
        <ErrorState description="No fue posible cargar las estadísticas." />
      )}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        {planning ? (
          <PlanningBoard
            planning={planning}
            from={from.toISOString()}
            days={days}
          />
        ) : (
          <ErrorState description="No fue posible cargar el planning board." />
        )} 

        {today ? (
          <TodayPanel today={today} />
        ) : (
          <ErrorState description="No fue posible cargar la operación del día." />
        )}
      </div>
    </section>
  );
}