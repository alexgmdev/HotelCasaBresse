"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { addDays } from "@/lib/dates";
import { formatShortDate } from "@/lib/formatters";

type PlanningToolbarProps = {
  from: string;
  days: number;
};

/**
 * Toolbar interactiva del planning board.
 *
 * Responsabilidades:
 * - cambiar el rango visible (7 / 14 / 30 días)
 * - mover el rango hacia atrás o adelante
 * - reflejar esos cambios en la URL
 *
 * La página server-side vuelve a hacer fetch usando searchParams.
 */
export function PlanningToolbar({ from, days }: PlanningToolbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  /**
   * Fecha inicial actualmente visible.
   */
  const fromDate = new Date(from);

  /**
   * Fecha final visible calculada a partir de "days".
   */
  const toDate = addDays(fromDate, days);

  /**
   * Actualiza los parámetros de la URL.
   *
   * Esto permite que:
   * - el dashboard sea compartible por URL
   * - el fetch siga ocurriendo del lado servidor
   * - no tengamos que mover toda la página a client component
   */
  function updateParams(nextFrom: Date, nextDays: number) {
    const params = new URLSearchParams(searchParams.toString());

    params.set("from", nextFrom.toISOString());
    params.set("days", String(nextDays));

    router.push(`/admin/dashboard?${params.toString()}`);
  }

  /**
   * Mueve el rango completo hacia atrás.
   * Ejemplo: si ves 14 días, retrocede 14 días.
   */
  function handlePrevious() {
    updateParams(addDays(fromDate, -days), days);
  }

  /**
   * Mueve el rango completo hacia adelante.
   */
  function handleNext() {
    updateParams(addDays(fromDate, days), days);
  }

  /**
   * Cambia la cantidad de días visibles y mantiene la fecha inicial.
   */
  function handleDaysChange(nextDays: number) {
    updateParams(fromDate, nextDays);
  }

  return (
    <div className="flex flex-col gap-4 border-b border-neutral-200 px-5 py-4 md:flex-row md:items-center md:justify-between">
      {/* Resumen del rango actual */}
      <div>
        <h3 className="text-base font-semibold">Planning board</h3>
        <p className="mt-0.5 text-sm text-neutral-500">
          {formatShortDate(from)} - {formatShortDate(toDate.toISOString())}
        </p>
      </div>

      {/* Acciones del toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-xl border border-neutral-200 bg-white p-1">
          {[7, 14, 30].map((option) => {
            const active = days === option;

            return (
              <button
                key={option}
                onClick={() => handleDaysChange(option)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                {option} días
              </button>
            );
          })}
        </div>

        <button
          onClick={handlePrevious}
          className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
        >
          Anterior
        </button>

        <button
          onClick={handleNext}
          className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}