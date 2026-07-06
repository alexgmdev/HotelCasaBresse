"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RatePlanItem } from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";
import { RatePlanFormDrawer } from "./rate-plan-form-drawer";

type Props = {
  roomId: string;
};

export function RatePlansManager({ roomId }: Props) {
  const [plans, setPlans] = useState<RatePlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<RatePlanItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function loadPlans() {
    try {
      setLoading(true);
      const data = await dashboardApi.getRatePlans(roomId);
      setPlans(data);
    } catch {
      toast.error("No se pudieron cargar los planes tarifarios.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPlans();
  }, [roomId]);

  async function handleDelete(id: string) {
    try {
      setDeletingId(id);
      await dashboardApi.deleteRatePlan(roomId, id);
      toast.success("Plan eliminado.");
      await loadPlans();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "No se pudo eliminar el plan."
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSuccess() {
    setCreateOpen(false);
    setEditingPlan(null);
    await loadPlans();
    toast.success("Plan guardado correctamente.");
  }

  return (
    <div className="space-y-3">
      {/* Header de sección */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-neutral-900">
            Planes tarifarios
          </p>
          <p className="text-xs text-neutral-500">
            Con/sin desayuno, política de cancelación y estado.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="rounded-xl border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition"
        >
          + Nuevo plan
        </button>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-16 rounded-xl bg-neutral-100 animate-pulse"
            />
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-200 px-4 py-6 text-center">
          <p className="text-sm text-neutral-500">
            Esta habitación no tiene planes tarifarios.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="mt-2 text-sm font-medium text-neutral-900 underline underline-offset-2 hover:text-neutral-700 transition"
          >
            Crear el primero
          </button>
        </div>
      ) : (
        <ul className="space-y-2">
          {plans.map((plan) => (
            <li
              key={plan.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-neutral-900 truncate">
                    {plan.name}
                  </span>
                  {!plan.isActive && (
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-500">
                      Inactivo
                    </span>
                  )}
                  {plan.includesBreakfast && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700 border border-emerald-100">
                      Con desayuno
                    </span>
                  )}
                  {!plan.isRefundable && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700 border border-amber-100">
                      No reembolsable
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-neutral-500">
                  {plan.includesBreakfast && (
                    <span>
                      Desayuno:{" "}
                      <span className="font-medium text-neutral-700">
                        ${Number(plan.breakfastPriceCop).toLocaleString("es-CO")} COP
                      </span>
                      /persona/noche
                    </span>
                  )}
                  {plan.isRefundable && plan.cancellationHours != null && (
                    <span>
                      Cancelación gratis hasta{" "}
                      <span className="font-medium text-neutral-700">
                        {plan.cancellationHours}h
                      </span>{" "}
                      antes
                    </span>
                  )}
                  <span>
                    IVA:{" "}
                    <span className="font-medium text-neutral-700">
                      19% CO · 0% extranjeros
                    </span>
                  </span>
                </div>
              </div>

              {/* Acciones */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingPlan(plan)}
                  className="rounded-lg px-2.5 py-1.5 text-xs text-neutral-600 hover:bg-neutral-100 transition"
                >
                  Editar
                </button>
                <button
                  type="button"
                  disabled={deletingId === plan.id}
                  onClick={() => handleDelete(plan.id)}
                  className="rounded-lg px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
                >
                  {deletingId === plan.id ? "..." : "Eliminar"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Drawers */}
      <RatePlanFormDrawer
        open={createOpen}
        mode="create"
        roomId={roomId}
        plan={null}
        onClose={() => setCreateOpen(false)}
        onSuccess={handleSuccess}
      />
      <RatePlanFormDrawer
        open={Boolean(editingPlan)}
        mode="edit"
        roomId={roomId}
        plan={editingPlan}
        onClose={() => setEditingPlan(null)}
        onSuccess={handleSuccess}
      />
    </div>
  );
}