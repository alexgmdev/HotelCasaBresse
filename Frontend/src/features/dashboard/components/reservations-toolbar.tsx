"use client";

import {
  ReservationDatePreset,
  ReservationPaymentFilter,
  ReservationStatusFilter,
} from "../types/dashboard.types";

type ReservationsToolbarProps = {
  query: string;
  statusFilter: ReservationStatusFilter;
  paymentFilter: ReservationPaymentFilter;
  datePreset: ReservationDatePreset;
  customFrom: string;
  customTo: string;
  resultsCount: number;
  totalCount: number;
  onQueryChange: (value: string) => void;
  onStatusFilterChange: (value: ReservationStatusFilter) => void;
  onPaymentFilterChange: (value: ReservationPaymentFilter) => void;
  onDatePresetChange: (value: ReservationDatePreset) => void;
  onCustomFromChange: (value: string) => void;
  onCustomToChange: (value: string) => void;
  onClear: () => void;
  onCreate: () => void;
};

export function ReservationsToolbar({
  query,
  statusFilter,
  paymentFilter,
  datePreset,
  customFrom,
  customTo,
  resultsCount,
  totalCount,
  onQueryChange,
  onStatusFilterChange,
  onPaymentFilterChange,
  onDatePresetChange,
  onCustomFromChange,
  onCustomToChange,
  onClear,
  onCreate,
}: ReservationsToolbarProps) {
  const hasActiveFilters =
    query.trim() !== "" ||
    statusFilter !== "all" ||
    paymentFilter !== "all" ||
    datePreset !== "all";

  return (
    <div className="space-y-4 border-b border-neutral-200 px-5 py-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-base font-semibold text-neutral-900">
            Reservas registradas
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            {resultsCount !== totalCount
              ? `${resultsCount} de ${totalCount} resultados`
              : `${totalCount} resultados`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClear}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100"
            >
              Limpiar filtros
            </button>
          )}

          <button
            type="button"
            onClick={onCreate}
            className="rounded-xl bg-neutral-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            Nueva reserva
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Buscar por nombre, email o habitación..."
          className="input lg:col-span-1"
        />

        <select
          value={statusFilter}
          onChange={(e) =>
            onStatusFilterChange(e.target.value as ReservationStatusFilter)
          }
          className="input"
        >
          <option value="all">Todos los estados</option>
          <option value="pending">Pendiente</option>
          <option value="confirmed">Confirmada</option>
          <option value="checked_in">Check-in</option>
          <option value="checked_out">Check-out</option>
          <option value="cancelled">Cancelada</option>
          <option value="no_show">No show</option>
        </select>

        <select
          value={paymentFilter}
          onChange={(e) =>
            onPaymentFilterChange(e.target.value as ReservationPaymentFilter)
          }
          className="input"
        >
          <option value="all">Todos los pagos</option>
          <option value="unpaid">No pagada</option>
          <option value="partial">Parcial</option>
          <option value="paid">Pagada</option>
          <option value="refunded">Reembolsada</option>
        </select>

        <select
          value={datePreset}
          onChange={(e) =>
            onDatePresetChange(e.target.value as ReservationDatePreset)
          }
          className="input"
        >
          <option value="all">Todas las fechas</option>
          <option value="today">Check-in hoy</option>
          <option value="this-week">Esta semana</option>
          <option value="this-month">Este mes</option>
          <option value="custom">Rango personalizado</option>
        </select>
      </div>

      {datePreset === "custom" && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5 lg:col-start-4">
            <label className="text-xs font-medium text-neutral-500">
              Check-in desde
            </label>
            <input
              type="date"
              value={customFrom}
              onChange={(e) => onCustomFromChange(e.target.value)}
              className="input"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-neutral-500">
              Check-in hasta
            </label>
            <input
              type="date"
              value={customTo}
              onChange={(e) => onCustomToChange(e.target.value)}
              className="input"
            />
          </div>
        </div>
      )}

      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {query.trim() && (
            <FilterChip
              label={`Búsqueda: "${query.trim()}"`}
              onRemove={() => onQueryChange("")}
            />
          )}

          {statusFilter !== "all" && (
            <FilterChip
              label={`Estado: ${statusFilter}`}
              onRemove={() => onStatusFilterChange("all")}
            />
          )}

          {paymentFilter !== "all" && (
            <FilterChip
              label={`Pago: ${paymentFilter}`}
              onRemove={() => onPaymentFilterChange("all")}
            />
          )}

          {datePreset !== "all" && (
            <FilterChip
              label={`Fecha: ${
                datePreset === "today"
                  ? "Hoy"
                  : datePreset === "this-week"
                  ? "Esta semana"
                  : datePreset === "this-month"
                  ? "Este mes"
                  : customFrom && customTo
                  ? `${customFrom} → ${customTo}`
                  : "Personalizado"
              }`}
              onRemove={() => onDatePresetChange("all")}
            />
          )}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
      {label}
      <button
        type="button"
        onClick={onRemove}
        className="text-neutral-400 transition hover:text-neutral-700"
        aria-label={`Quitar filtro: ${label}`}
      >
        ✕
      </button>
    </span>
  );
}