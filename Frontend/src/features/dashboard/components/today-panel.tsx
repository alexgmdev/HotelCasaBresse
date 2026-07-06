"use client";

/**
 * 'use client' porque usamos estado para manejar la tab activa.
 * Los datos los recibe como props desde la página (server component).
 */

import { useState } from "react";
import {
  DashboardTodayResponse,
  TodayReservation,
  PendingReservation,
  NewContactRequest,
} from "../types/dashboard.types";
import { formatShortDate } from "@/lib/formatters";

type TodayPanelProps = {
  today: DashboardTodayResponse;
};

/**
 * Tabs disponibles en el panel.
 */
type TabKey = "arrivals" | "departures" | "inHouse" | "pending" | "messages";

const TABS: { key: TabKey; label: string; summaryKey: keyof DashboardTodayResponse["summary"] }[] = [
  { key: "arrivals", label: "Llegadas", summaryKey: "arrivalsCount" },
  { key: "departures", label: "Salidas", summaryKey: "departuresCount" },
  { key: "inHouse", label: "Alojados", summaryKey: "inHouseCount" },
  { key: "pending", label: "Pendientes", summaryKey: "pendingReservationsCount" },
  { key: "messages", label: "Mensajes", summaryKey: "newContactRequestsCount" },
];

/**
 * Panel de operación diaria del hotel.
 *
 * Muestra en tabs:
 * - llegadas del día
 * - salidas del día
 * - huéspedes actualmente alojados
 * - reservas pendientes sin confirmar
 * - mensajes de contacto nuevos
 */
export function TodayPanel({ today }: TodayPanelProps) {
  // Tab activa por defecto: llegadas
  const [activeTab, setActiveTab] = useState<TabKey>("arrivals");

  return (
    <div className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white shadow-sm">

      {/* Encabezado del panel */}
      <div className="border-b border-neutral-200 px-5 py-4">
        <h3 className="text-base font-semibold">Operación de hoy</h3>
        <p className="mt-0.5 text-sm text-neutral-500">
          {formatShortDate(today.today.date)}
        </p>
      </div>

      {/* Tabs de navegación con contadores */}
      <div className="flex gap-1 overflow-x-auto border-b border-neutral-200 px-5 pt-3">
        {TABS.map((tab) => {
          const count = today.summary[tab.summaryKey];
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`
                flex shrink-0 items-center gap-1.5 rounded-t-lg px-3 py-2 text-sm font-medium transition
                ${isActive
                  ? "border-b-2 border-neutral-900 text-neutral-900"
                  : "text-neutral-500 hover:text-neutral-700"
                }
              `}
            >
              {tab.label}
              {/* Badge con el conteo de items en cada tab */}
              <span
                className={`
                  rounded-full px-1.5 py-0.5 text-xs font-semibold
                  ${count > 0
                    ? "bg-neutral-900 text-white"
                    : "bg-neutral-100 text-neutral-500"
                  }
                `}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Contenido del tab activo */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {activeTab === "arrivals" && (
          <ReservationList
            items={today.arrivals}
            emptyMessage="No hay llegadas programadas para hoy."
            dateLabel="Check-in"
            dateField="checkIn"
          />
        )}

        {activeTab === "departures" && (
          <ReservationList
            items={today.departures}
            emptyMessage="No hay salidas programadas para hoy."
            dateLabel="Check-out"
            dateField="checkOut"
          />
        )}

        {activeTab === "inHouse" && (
          <ReservationList
            items={today.inHouse}
            emptyMessage="No hay huéspedes alojados actualmente."
            dateLabel="Sale el"
            dateField="checkOut"
          />
        )}

        {activeTab === "pending" && (
          <PendingList
            items={today.pendingReservations}
            emptyMessage="No hay reservas pendientes de confirmar."
          />
        )}

        {activeTab === "messages" && (
          <MessageList
            items={today.newContactRequests}
            emptyMessage="No hay mensajes nuevos."
          />
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────────── */
/* Sub-componentes internos del panel                */
/* ───────────────────────────────────────────────── */

/**
 * Lista genérica para llegadas, salidas y alojados.
 *
 * `dateField` indica qué campo de fecha mostrar (checkIn o checkOut).
 */
function ReservationList({
  items,
  emptyMessage,
  dateLabel,
  dateField,
}: {
  items: TodayReservation[];
  emptyMessage: string;
  dateLabel: string;
  dateField: "checkIn" | "checkOut";
}) {
  if (items.length === 0) {
    return <EmptyMessage text={emptyMessage} />;
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-xl border border-neutral-100 bg-neutral-50 p-4"
        >
          {/* Nombre y habitación */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-neutral-900">
                {item.guestName}
              </p>
              <p className="text-sm text-neutral-500">{item.room.name}</p>
            </div>

            {/* Badge de estado */}
            <StatusBadge status={item.status} />
          </div>

          {/* Fecha y cantidad de huéspedes */}
          <div className="mt-3 flex items-center gap-4 text-xs text-neutral-500">
            <span>
              {dateLabel}: {formatShortDate(item[dateField])}
            </span>
            <span>{item.guests} huéspedes</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Lista de reservas pendientes.
 * Igual a ReservationList pero muestra el rango completo y fecha de creación.
 */
function PendingList({
  items,
  emptyMessage,
}: {
  items: PendingReservation[];
  emptyMessage: string;
}) {
  if (items.length === 0) {
    return <EmptyMessage text={emptyMessage} />;
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-xl border border-amber-100 bg-amber-50 p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-neutral-900">
                {item.guestName}
              </p>
              <p className="text-sm text-neutral-500">{item.room.name}</p>
            </div>
            <StatusBadge status={item.status} />
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-xs text-neutral-500">
            <span>
              {formatShortDate(item.checkIn)} → {formatShortDate(item.checkOut)}
            </span>
            <span>{item.guests} huéspedes</span>
          </div>

          {/* Fecha en que se creó la solicitud */}
          <p className="mt-1 text-xs text-neutral-400">
            Creada el {formatShortDate(item.createdAt)}
          </p>
        </li>
      ))}
    </ul>
  );
}

/**
 * Lista de mensajes de contacto nuevos.
 */
function MessageList({
  items,
  emptyMessage,
}: {
  items: NewContactRequest[];
  emptyMessage: string;
}) {
  if (items.length === 0) {
    return <EmptyMessage text={emptyMessage} />;
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-xl border border-neutral-100 bg-neutral-50 p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-neutral-900">
                {item.fullName}
              </p>
              <p className="text-sm text-neutral-500">{item.email}</p>
            </div>

            <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
              Nuevo
            </span>
          </div>

          {/* Asunto del mensaje */}
          {item.subject && (
            <p className="mt-2 text-sm font-medium text-neutral-700">
              {item.subject}
            </p>
          )}

          {/* Fragmento del mensaje */}
          <p className="mt-1 line-clamp-2 text-sm text-neutral-500">
            {item.message}
          </p>

          <p className="mt-2 text-xs text-neutral-400">
            {formatShortDate(item.createdAt)}
          </p>
        </li>
      ))}
    </ul>
  );
}

/**
 * Mensaje de lista vacía reutilizable.
 */
function EmptyMessage({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <p className="text-sm text-neutral-400">{text}</p>
    </div>
  );
}

/**
 * Badge de estado de la reserva.
 *
 * Colorea según el estado: PENDING, CONFIRMED, PAID, CANCELLED.
 */
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    CONFIRMED: "bg-green-100 text-green-700",
    PAID: "bg-emerald-100 text-emerald-800",
    CANCELLED: "bg-red-100 text-red-700",
  };

  const labels: Record<string, string> = {
    PENDING: "Pendiente",
    CONFIRMED: "Confirmada",
    PAID: "Pagada",
    CANCELLED: "Cancelada",
  };

  const style = styles[status] ?? "bg-neutral-100 text-neutral-600";
  const label = labels[status] ?? status;

  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>
      {label}
    </span>
  );
}