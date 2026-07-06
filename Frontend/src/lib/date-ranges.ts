//para calcular fechas en un rango predeterminado solicitado por el usuario.

export type DateRange = {
  from: string | null;
  to: string | null;
};

function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getDateRangeFromPreset(
  preset: "all" | "today" | "this-week" | "this-month" | "custom",
  customFrom?: string,
  customTo?: string
): DateRange {
  const now = new Date();

  if (preset === "today") {
    const today = toISODate(now);
    return { from: today, to: today };
  }

  if (preset === "this-week") {
    const day = now.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return { from: toISODate(monday), to: toISODate(sunday) };
  }

  if (preset === "this-month") {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { from: toISODate(firstDay), to: toISODate(lastDay) };
  }

  if (preset === "custom") {
    return {
      from: customFrom ?? null,
      to: customTo ?? null,
    };
  }

  return { from: null, to: null };
}