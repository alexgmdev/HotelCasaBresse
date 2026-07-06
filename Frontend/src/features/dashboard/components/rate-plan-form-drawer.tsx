"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  RatePlanItem,
  CreateRatePlanPayload,
} from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";

type Props = {
  open: boolean;
  mode: "create" | "edit";
  roomId: string;
  plan: RatePlanItem | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
};

type FormState = {
  name: string;
  includesBreakfast: boolean;
  breakfastPriceCop: string;
  isRefundable: boolean;
  cancellationHours: string;
  isActive: boolean;
};

const EMPTY: FormState = {
  name: "",
  includesBreakfast: false,
  breakfastPriceCop: "0",
  isRefundable: true,
  cancellationHours: "",
  isActive: true,
};

export function RatePlanFormDrawer({
  open,
  mode,
  roomId,
  plan,
  onClose,
  onSuccess,
}: Props) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === "edit" && plan) {
      setForm({
        name: plan.name,
        includesBreakfast: plan.includesBreakfast,
        breakfastPriceCop: String(plan.breakfastPriceCop),
        isRefundable: plan.isRefundable,
        cancellationHours:
          plan.cancellationHours != null
            ? String(plan.cancellationHours)
            : "",
        isActive: plan.isActive,
      });
      return;
    }
    setForm(EMPTY);
  }, [mode, plan, open]);

  if (!open) return null;

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit() {
    setError(null);

    if (!form.name.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }

    if (
      form.includesBreakfast &&
      (!form.breakfastPriceCop || Number(form.breakfastPriceCop) <= 0)
    ) {
      setError("Ingresa el precio del desayuno.");
      return;
    }

    const payload: CreateRatePlanPayload = {
      name: form.name.trim(),
      includesBreakfast: form.includesBreakfast,
      breakfastPriceCop: form.includesBreakfast
        ? Number(form.breakfastPriceCop)
        : 0,
      isRefundable: form.isRefundable,
      cancellationHours:
        form.isRefundable && form.cancellationHours
          ? Number(form.cancellationHours)
          : null,
      isActive: form.isActive,
    };

    try {
      setSubmitting(true);
      if (mode === "create") {
        await dashboardApi.createRatePlan(roomId, payload);
      } else if (plan) {
        await dashboardApi.updateRatePlan(roomId, plan.id, payload);
      }
      await onSuccess();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "No se pudo guardar el plan.";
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
              {mode === "create" ? "Nuevo plan tarifario" : "Editar plan"}
            </h3>
            <p className="mt-0.5 text-sm text-neutral-500">
              Configura nombre, desayuno, cancelación e IVA.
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

        {/* Contenido */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
            {/* Nombre */}
            <Field label="Nombre del plan">
              <input
                type="text"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Ej: Solo alojamiento, Con desayuno"
                className="input"
              />
            </Field>

            {/* Desayuno */}
            <div className="space-y-3">
              <Toggle
                checked={form.includesBreakfast}
                onChange={(v) => {
                  set("includesBreakfast", v);
                  if (!v) set("breakfastPriceCop", "0");
                }}
                label="Incluye desayuno"
                description="Se sumará al total de la reserva por persona por noche."
              />
              {form.includesBreakfast && (
                <Field label="Precio desayuno por persona/noche (COP)">
                  <input
                    type="number"
                    min={1}
                    step="1"
                    value={form.breakfastPriceCop}
                    onChange={(e) => set("breakfastPriceCop", e.target.value)}
                    className="input"
                  />
                </Field>
              )}
            </div>

            {/* IVA */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">
              <p className="text-sm font-medium text-neutral-700">IVA</p>
              <p className="text-sm text-neutral-500 mt-0.5">
                Se aplica automáticamente según la nacionalidad del huésped:{" "}
                <span className="font-medium text-neutral-700">
                  19% colombianos · 0% extranjeros
                </span>
                . No es configurable por plan.
              </p>
            </div>

            {/* Cancelación */}
            <div className="space-y-3">
              <Toggle
                checked={form.isRefundable}
                onChange={(v) => {
                  set("isRefundable", v);
                  if (!v) set("cancellationHours", "");
                }}
                label="Política reembolsable"
                description="El huésped puede cancelar sin cargo dentro del plazo."
              />
              {form.isRefundable && (
                <Field label="Horas antes del check-in para cancelar gratis">
                  <input
                    type="number"
                    min={1}
                    step="1"
                    value={form.cancellationHours}
                    onChange={(e) => set("cancellationHours", e.target.value)}
                    placeholder="Ej: 48"
                    className="input"
                  />
                </Field>
              )}
            </div>

            {/* Activo */}
            <Toggle
              checked={form.isActive}
              onChange={(v) => set("isActive", v)}
              label="Plan activo"
              description="Si está inactivo no aparece en el flujo de reservas."
            />

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-neutral-200 px-5 py-4 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50 transition"
            >
              {submitting
                ? "Guardando..."
                : mode === "create"
                ? "Crear plan"
                : "Guardar cambios"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );

  return createPortal(content, document.body);
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-neutral-700">{label}</label>
      {children}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3 cursor-pointer hover:bg-neutral-50 transition">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
      />
      <div>
        <p className="text-sm font-medium text-neutral-900">{label}</p>
        {description && (
          <p className="text-xs text-neutral-500">{description}</p>
        )}
      </div>
    </label>
  );
}