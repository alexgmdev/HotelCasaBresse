"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminRoomItem, AvailabilityItem } from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";
import { AvailabilityCalendar } from "./availability-calendar";
import { BlockDatesDrawer } from "./block-dates-drawer";

type Props = {
  rooms: AdminRoomItem[];
};

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

export function AvailabilityClient({ rooms }: Props) {
  const today = new Date();
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    rooms[0]?.id ?? ""
  );
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [availability, setAvailability] = useState<AvailabilityItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);

  async function loadCalendar(roomId: string) {
    if (!roomId) return;
    try {
      setLoading(true);
      const data = await dashboardApi.getRoomCalendar(roomId);
      setAvailability(data);
    } catch {
      toast.error("No se pudo cargar el calendario.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setSelectedDates([]);
    loadCalendar(selectedRoomId);
  }, [selectedRoomId]);

  function handleToggleDate(date: string) {
    setSelectedDates((prev) =>
      prev.includes(date) ? prev.filter((d) => d !== date) : [...prev, date]
    );
  }

  function handlePrevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
    setSelectedDates([]);
  }

  function handleNextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
    setSelectedDates([]);
  }

  async function handleDrawerSuccess() {
    setDrawerOpen(false);
    setSelectedDates([]);
    await loadCalendar(selectedRoomId);
  }

  // Stats del mes actual
  const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
  const monthItems = availability.filter((a) =>
    a.date.startsWith(monthKey)
  );
  const blockedCount = monthItems.filter((a) => !a.isAvailable).length;
  const specialPriceCount = monthItems.filter(
    (a) => a.isAvailable && a.priceCop != null
  ).length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
      {/* Panel izquierdo — selector habitación */}
      <aside className="space-y-4">
        <p className="text-sm font-medium text-neutral-700">Habitación</p>
        <ul className="space-y-1.5">
          {rooms.map((room) => (
            <li key={room.id}>
              <button
                type="button"
                onClick={() => setSelectedRoomId(room.id)}
                className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                  selectedRoomId === room.id
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50"
                }`}
              >
                <p className="font-medium truncate">{room.name}</p>
                <p
                  className={`text-xs mt-0.5 ${
                    selectedRoomId === room.id
                      ? "text-neutral-300"
                      : "text-neutral-400"
                  }`}
                >
                  Capacidad {room.capacity} · {room.isActive ? "Activa" : "Inactiva"}
                </p>
              </button>
            </li>
          ))}
        </ul>

        {/* Leyenda */}
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 space-y-2">
          <p className="text-xs font-medium text-neutral-500">Leyenda</p>
          {[
            { color: "bg-white border-neutral-200", label: "Disponible" },
            { color: "bg-rose-50 border-rose-200", label: "Bloqueada" },
            { color: "bg-amber-50 border-amber-200", label: "Precio especial" },
            { color: "bg-neutral-900 border-neutral-900", label: "Seleccionada" },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`h-4 w-4 rounded-md border ${color} shrink-0`}
              />
              <span className="text-xs text-neutral-600">{label}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* Panel derecho — calendario */}
      <div className="space-y-4">
        {/* Header del calendario */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-100 transition"
            >
              ←
            </button>
            <h2 className="text-base font-semibold text-neutral-900 w-44 text-center">
              {MONTH_NAMES[month]} {year}
            </h2>
            <button
              type="button"
              onClick={handleNextMonth}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-100 transition"
            >
              →
            </button>
          </div>

          {/* Stats del mes */}
          <div className="hidden md:flex items-center gap-4 text-xs text-neutral-500">
            <span>
              <span className="font-medium text-rose-600">{blockedCount}</span>{" "}
              bloqueadas
            </span>
            <span>
              <span className="font-medium text-amber-600">
                {specialPriceCount}
              </span>{" "}
              precio especial
            </span>
          </div>
        </div>

        {/* Calendario */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
          {loading ? (
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 35 }).map((_, i) => (
                <div
                  key={i}
                  className="h-12 rounded-xl bg-neutral-100 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <AvailabilityCalendar
              year={year}
              month={month}
              availability={availability}
              selectedDates={selectedDates}
              onToggleDate={handleToggleDate}
            />
          )}
        </div>

        {/* Barra de acción flotante */}
        {selectedDates.length > 0 && (
          <div className="sticky bottom-4 flex items-center justify-between rounded-2xl border border-neutral-200 bg-white px-5 py-3 shadow-lg">
            <div>
              <p className="text-sm font-medium text-neutral-900">
                {selectedDates.length} fecha(s) seleccionada(s)
              </p>
              <p className="text-xs text-neutral-500">
                ¿Qué deseas hacer con estas fechas?
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDates([])}
                className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-100 transition"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 transition"
              >
                Configurar fechas
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Drawer */}
      <BlockDatesDrawer
        open={drawerOpen}
        roomId={selectedRoomId}
        selectedDates={selectedDates}
        onClose={() => setDrawerOpen(false)}
        onSuccess={handleDrawerSuccess}
      />
    </div>
  );
}