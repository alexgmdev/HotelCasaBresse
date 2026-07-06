import {
  PlanningReservation,
  PlanningRoomLane,
} from "../types/dashboard.types";
import {
  getReservationStatusStyles,
  isManualBlockOnDay,
  toDayKey,
} from "../utils/planning-grid";
import { formatCurrencyCop } from "@/lib/formatters";

/**
 * Tipo para reserva ya posicionada en el tablero
 * y enriquecida con roomName.
 */
export type PositionedReservation = PlanningReservation & {
  roomName: string;
  startIndex: number;
  span: number;
};

type PlanningRowProps = {
  lane: PlanningRoomLane;
  visibleDays: string[];
  reservationBlocks: PositionedReservation[];
  onReservationClick: (reservation: PositionedReservation) => void;
};

/**
 * Fila del planning por habitación.
 *
 * Dibuja:
 * - columna fija con datos de la habitación
 * - celdas base por día
 * - overlay de reservas clicables
 */
export function PlanningRow({
  lane,
  visibleDays,
  reservationBlocks,
  onReservationClick,
}: PlanningRowProps) {
  return (
    <>
      {/* Columna fija */}
      <div className="sticky left-0 z-10 border-b border-r border-neutral-200 bg-white px-4 py-4">
        <p className="text-sm font-semibold text-neutral-900">{lane.room.name}</p>
        <div className="mt-1 space-y-1 text-xs text-neutral-500">
          <p>Capacidad: {lane.room.capacity} huéspedes</p>
          <p>Base: {formatCurrencyCop(Number(lane.room.basePriceCop))}</p>
          <p>
            {lane.summary.reservationCount} reservas · {lane.summary.blockedCount} bloqueos
          </p>
        </div>
      </div>

      {/* Zona de celdas */}
      <div
        className="relative col-span-full border-b border-neutral-200"
        style={{
          gridColumn: `2 / span ${visibleDays.length}`,
        }}
      >
        {/* Celdas base */}
        <div
          className="grid min-h-[88px]"
          style={{
            gridTemplateColumns: `repeat(${visibleDays.length}, minmax(72px, 1fr))`,
          }}
        >
          {visibleDays.map((day) => {
            const hasManualBlock = lane.manualBlocks.some((block) =>
              isManualBlockOnDay(block, day)
            );

            return (
              <div
                key={`${lane.room.id}-${toDayKey(day)}`}
                className={`
                  border-r border-neutral-100
                  ${hasManualBlock ? "bg-stone-100" : "bg-white"}
                `}
              >
                {hasManualBlock && (
                  <div className="flex h-full items-center justify-center">
                    <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                      Bloqueado
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Reservas superpuestas */}
        <div className="absolute inset-0 p-2">
          <div
            className="grid h-full"
            style={{
              gridTemplateColumns: `repeat(${visibleDays.length}, minmax(72px, 1fr))`,
            }}
          >
            {reservationBlocks.map((reservation) => (
              <button
                key={reservation.id}
                type="button"
                onClick={() => onReservationClick(reservation)}
                className={`
                  flex h-12 items-center overflow-hidden rounded-xl border px-3 text-left text-xs font-medium shadow-sm transition hover:brightness-95
                  ${getReservationStatusStyles(reservation.status)}
                `}
                style={{
                  gridColumn: `${reservation.startIndex + 1} / span ${reservation.span}`,
                  alignSelf: "center",
                }}
                title={`${reservation.guestName} · ${reservation.guests} huéspedes`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate">{reservation.guestName}</span>
                  <span className="shrink-0 opacity-70">
                    · {reservation.guests} huésp.
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}