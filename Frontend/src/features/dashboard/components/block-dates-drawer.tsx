"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { dashboardApi } from "../services/dashboard-api";

type Props = {
  open: boolean;
  roomId: string;
  selectedDates: string[];
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
};

type Mode = "block" | "price";

export function BlockDatesDrawer({
  open,
  roomId,
  selectedDates,
  onClose,
  onSuccess,
}: Props) {
  const [mode, setMode] = useState<Mode>("block");
  const [priceCop, setPriceCop] = useState("");
  const [minNights, setMinNights] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleBlock() {
    setError(null);
    try {
      setSubmitting(true);
      await dashboardApi.blockRoomDates(roomId, {
        dates: selectedDates,
        isAvailable: false,
        priceCop: null,
        minNights: null,
      });
      toast.success(`${selectedDates.length} fecha(s) bloqueada(s).`);
      await onSuccess();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al bloquear.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSetPrice() {
    setError(null);
    if (!priceCop || Number(priceCop) <= 0) {
      setError("Ingresa un precio válido.");
      return;
    }
    try {
      setSubmitting(true);
      await dashboardApi.blockRoomDates(roomId, {
        dates: selectedDates,
        isAvailable: true,
        priceCop: Number(priceCop),
        minNights: minNights ? Number(minNights) : null,
      });
      toast.success(`Precio especial aplicado a ${selectedDates.length} fecha(s).`);
      await onSuccess();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al aplicar precio.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUnblock() {
    setError(null);
    try {
      setSubmitting(true);
      await dashboardApi.removeRoomDates(roomId, { dates: selectedDates });
      toast.success(`${selectedDates.length} fecha(s) desbloqueada(s).`);
      await onSuccess();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al desbloquear.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const content = (
    <>
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="fixed inset-0 z-[60] bg-black/20"
      />
      <aside className="fixed right-0 top-0 z-[70] h-screen w-full max-w-md border-l border-neutral-200 bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-neutral-900">
              Configurar fechas
            </h3>
            <p className="mt-0.5 text-sm text-neutral-500">
              {selectedDates.length} fecha(s) seleccionada(s)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-neutral-200 px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-100 transition"
          >
            Cerrar
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Fechas seleccionadas */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">
            <p className="text-xs font-medium text-neutral-500 mb-2">
              Fechas seleccionadas
            </p>
            <div className="flex flex-wrap gap-1.5">
              {selectedDates.slice(0, 10).map((d) => (
                <span
                  key={d}
                  className="rounded-full bg-white border border-neutral-200 px-2.5 py-0.5 text-xs text-neutral-700"
                >
                  {new Date(d + "T12:00:00").toLocaleDateString("es-CO", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              ))}
              {selectedDates.length > 10 && (
                <span className="rounded-full bg-neutral-200 px-2.5 py-0.5 text-xs text-neutral-600">
                  +{selectedDates.length - 10} más
                </span>
              )}
            </div>
          </div>

          {/* Tabs de modo */}
          <div className="flex rounded-xl border border-neutral-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setMode("block")}
              className={`flex-1 py-2.5 text-sm font-medium transition ${
                mode === "block"
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              Bloquear fechas
            </button>
            <button
              type="button"
              onClick={() => setMode("price")}
              className={`flex-1 py-2.5 text-sm font-medium transition border-l border-neutral-200 ${
                mode === "price"
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              Precio especial
            </button>
          </div>

          {mode === "block" && (
            <div className="space-y-4">
              <p className="text-sm text-neutral-600">
                Las fechas seleccionadas quedarán bloqueadas y no podrán ser
                reservadas por huéspedes.
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={handleBlock}
                className="w-full rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50 transition"
              >
                {submitting ? "Bloqueando..." : "Bloquear fechas seleccionadas"}
              </button>
              <div className="border-t border-neutral-100 pt-4">
                <p className="text-xs text-neutral-500 mb-3">
                  ¿Quieres desbloquear estas fechas?
                </p>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleUnblock}
                  className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50 transition"
                >
                  {submitting ? "Procesando..." : "Eliminar bloqueos"}
                </button>
              </div>
            </div>
          )}

          {mode === "price" && (
            <div className="space-y-4">
              <p className="text-sm text-neutral-600">
                Asigna un precio especial para las fechas seleccionadas. La
                habitación seguirá disponible para reservas.
              </p>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-neutral-700">
                  Precio por noche (COP)
                </label>
                <input
                  type="number"
                  min={1}
                  step="1"
                  value={priceCop}
                  onChange={(e) => setPriceCop(e.target.value)}
                  placeholder="Ej: 180000"
                  className="input w-full"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-neutral-700">
                  Mínimo de noches{" "}
                  <span className="text-neutral-400 font-normal">(opcional)</span>
                </label>
                <input
                  type="number"
                  min={1}
                  step="1"
                  value={minNights}
                  onChange={(e) => setMinNights(e.target.value)}
                  placeholder="Ej: 2"
                  className="input w-full"
                />
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSetPrice}
                className="w-full rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50 transition"
              >
                {submitting ? "Aplicando..." : "Aplicar precio especial"}
              </button>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}
        </div>
      </aside>
    </>
  );

  return createPortal(content, document.body);
}