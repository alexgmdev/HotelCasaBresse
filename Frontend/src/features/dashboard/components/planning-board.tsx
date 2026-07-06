"use client";

import { useMemo, useState } from "react";
import {
  DashboardPlanningResponse,
  PlanningReservation,
} from "../types/dashboard.types";
import { PlanningRow } from "./room-lane";
import { getReservationSpan } from "../utils/planning-grid";
import { PlanningToolbar } from "./planning-toolbar";
import { ReservationDrawer } from "./reservation-drawer";

import type { PositionedReservation } from "./room-lane";

type PlanningBoardProps = {
  planning: DashboardPlanningResponse;
  from: string;
  days: number;
};

/**
 * Tipo para reserva seleccionada dentro del drawer.
 */
type SelectedReservation = PlanningReservation & {
  roomName: string;
};

/**
 * Planning board interactivo.
 *
 * Ahora:
 * - renderiza el tablero
 * - permite seleccionar una reserva
 * - abre un drawer con su detalle
 */
export function PlanningBoard({ planning, from, days }: PlanningBoardProps) {
  const visibleDays = planning.range.days;

  console.log(planning.range.days)

  /**
   * Estado de la reserva actualmente seleccionada.
   */
  const [selectedReservation, setSelectedReservation] =
    useState<SelectedReservation | null>(null);

  /**
   * Si hay una reserva seleccionada, el drawer está abierto.
   */
  const drawerOpen = Boolean(selectedReservation);

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <PlanningToolbar from={from} days={days} />

        <div className="overflow-x-auto">
          <div
            className="min-w-[1100px]"
            style={{
              display: "grid",
              gridTemplateColumns: `240px repeat(${visibleDays.length}, minmax(72px, 1fr))`,
            }}
          >
            {/* Esquina superior izquierda */}
            <div className="sticky left-0 z-20 border-b border-r border-neutral-200 bg-white px-4 py-3" />

            {/* Header de días */}
            {visibleDays.map((day) => {
              const date = new Date(day);

              return (
                <div
                  key={day}
                  className="border-b border-neutral-200 bg-white px-2 py-3 text-center"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                    {date.toLocaleDateString("es-CO", { weekday: "short" })}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-neutral-800">
                    {date.toLocaleDateString("es-CO", { day: "2-digit" })}
                  </p>
                </div>
              );
            })}

            {/* Filas de habitaciones */}
            {planning.lanes.map((lane) => {
              const reservationBlocks = lane.reservations
                .map((reservation) => {
                  const spanData = getReservationSpan(
                    reservation.checkIn,
                    reservation.checkOut,
                    visibleDays
                  );

                  if (!spanData) return null;

                  return {
                    ...reservation,
                    roomName: lane.room.name,
                    ...spanData,
                  };
                })
                  .filter((block): block is PositionedReservation => block !== null);

              return (
                <PlanningRow
                  key={lane.room.id}
                  lane={lane}
                  visibleDays={visibleDays}
                  reservationBlocks={reservationBlocks}
                  onReservationClick={(reservation) =>
                    setSelectedReservation(reservation)
                  }
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Drawer lateral con detalle */}
      <ReservationDrawer
        open={drawerOpen}
        reservation={selectedReservation}
        onClose={() => setSelectedReservation(null)}
      />
    </>
  );
}

