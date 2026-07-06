"use client";

import { useMemo, useState } from "react";
import { AvailabilityItem } from "../types/dashboard.types";
import { formatCurrencyCop } from "@/lib/formatters";

type Props = {
  year: number;
  month: number;
  availability: AvailabilityItem[];
  selectedDates: string[];
  onToggleDate: (date: string) => void;
};

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function AvailabilityCalendar({
  year,
  month,
  availability,
  selectedDates,
  onToggleDate,
}: Props) {
  const availabilityMap = useMemo(() => {
    const map = new Map<string, AvailabilityItem>();
    for (const item of availability) {
      map.set(item.date.slice(0, 10), item);
    }
    return map;
  }, [availability]);

  const days = useMemo(() => {
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const result: (Date | null)[] = [];

    // Padding inicial (lunes = 0)
    const startDay = (first.getDay() + 6) % 7;
    for (let i = 0; i < startDay; i++) result.push(null);

    for (let d = 1; d <= last.getDate(); d++) {
      result.push(new Date(year, month, d));
    }

    return result;
  }, [year, month]);

  const today = toDateKey(new Date());

  return (
    <div className="select-none">
      {/* Cabecera días semana */}
      <div className="grid grid-cols-7 mb-1">
        {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => (
          <div
            key={d}
            className="py-1.5 text-center text-xs font-medium text-neutral-400"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Celdas */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((date, i) => {
          if (!date) {
            return <div key={`empty-${i}`} />;
          }

          const key = toDateKey(date);
          const item = availabilityMap.get(key);
          const isBlocked = item && !item.isAvailable;
          const hasSpecialPrice = item && item.isAvailable && item.priceCop != null;
          const isSelected = selectedDates.includes(key);
          const isPast = key < today;

          return (
            <button
              key={key}
              type="button"
              disabled={isPast}
              onClick={() => onToggleDate(key)}
              className={`
                relative flex flex-col items-center justify-center rounded-xl border py-2 text-xs transition
                ${isPast ? "opacity-30 cursor-not-allowed" : "cursor-pointer"}
                ${
                  isSelected
                    ? "border-neutral-900 bg-neutral-900 text-white"
                    : isBlocked
                    ? "border-rose-200 bg-rose-50 text-rose-700"
                    : hasSpecialPrice
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50"
                }
              `}
            >
              <span className="font-medium leading-none">{date.getDate()}</span>
              {isBlocked && !isSelected && (
                <span className="mt-0.5 text-[10px] leading-none opacity-80">
                  Bloq.
                </span>
              )}
              {hasSpecialPrice && !isSelected && (
                <span className="mt-0.5 text-[10px] leading-none opacity-80 truncate w-full text-center px-1">
                  {formatCurrencyCop(Number(item.priceCop))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}