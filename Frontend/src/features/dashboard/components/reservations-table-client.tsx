"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ReservationListItem,
  ReservationDatePreset,
  ReservationPaymentFilter,
  ReservationStatusFilter,
  RoomOption,
} from "../types/dashboard.types";
import { ReservationsTable } from "./reservations-table";
import { ReservationDetailsDrawer } from "./reservation-details-drawer";
import { CreateReservationDrawer } from "./create-reservation-drawer";
import { ReservationsToolbar } from "./reservations-toolbar";
import { dashboardApi } from "../services/dashboard-api";
import { getDateRangeFromPreset } from "@/lib/date-ranges";

type ReservationsTableClientProps = {
  initialReservations: ReservationListItem[];
  rooms: RoomOption[];
};

export function ReservationsTableClient({
  initialReservations,
  rooms,
}: ReservationsTableClientProps) {
  const [reservations, setReservations] =
    useState<ReservationListItem[]>(initialReservations);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedReservationId, setSelectedReservationId] =
    useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<ReservationStatusFilter>("all");
  const [paymentFilter, setPaymentFilter] =
    useState<ReservationPaymentFilter>("all");
  const [datePreset, setDatePreset] =
    useState<ReservationDatePreset>("all");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const selectedReservation = useMemo(
    () =>
      reservations.find(
        (reservation) => reservation.id === selectedReservationId
      ) ?? null,
    [reservations, selectedReservationId]
  );

  const filteredReservations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const dateRange = getDateRangeFromPreset(
      datePreset,
      customFrom,
      customTo
    );

    return reservations.filter((reservation) => {
      const fullName =
        `${reservation.guestFirstName} ${reservation.guestLastName}`.toLowerCase();

      const matchesQuery =
        !normalizedQuery ||
        fullName.includes(normalizedQuery) ||
        (reservation.guestEmail ?? "")
          .toLowerCase()
          .includes(normalizedQuery) ||
        (reservation.room?.name ?? "")
          .toLowerCase()
          .includes(normalizedQuery);

      const matchesStatus =
        statusFilter === "all" ||
        reservation.status.toLowerCase() === statusFilter.toLowerCase();

      const matchesPayment =
        paymentFilter === "all" ||
        reservation.paymentStatus.toLowerCase() ===
          paymentFilter.toLowerCase();

      const checkIn = reservation.checkIn
        ? reservation.checkIn.slice(0, 10)
        : null;

      const matchesDate =
        !dateRange.from && !dateRange.to
          ? true
          : checkIn
          ? (!dateRange.from || checkIn >= dateRange.from) &&
            (!dateRange.to || checkIn <= dateRange.to)
          : true;

      return (
        matchesQuery && matchesStatus && matchesPayment && matchesDate
      );
    });
  }, [
    reservations,
    query,
    statusFilter,
    paymentFilter,
    datePreset,
    customFrom,
    customTo,
  ]);

  async function refreshReservations(nextSelectedId?: string | null) {
    try {
      setRefreshing(true);
      const nextReservations = await dashboardApi.listReservations();
      setReservations(nextReservations);

      if (typeof nextSelectedId !== "undefined") {
        setSelectedReservationId(nextSelectedId);
      }
    } catch {
      toast.error("No se pudo refrescar la lista de reservas.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleReservationCreated(createdId?: string) {
    setCreateOpen(false);
    await refreshReservations(createdId ?? null);
    toast.success("Reserva creada correctamente.");
  }

  async function handleReservationUpdated(updated: ReservationListItem) {
    await refreshReservations(updated.id);

    const status = updated.status?.toUpperCase();

    if (status === "CONFIRMED") {
      toast.success("Reserva confirmada.");
      return;
    }
    if (status === "CHECKED_IN") {
      toast.success("Check-in realizado correctamente.");
      return;
    }
    if (status === "CHECKED_OUT") {
      toast.success("Check-out realizado correctamente.");
      return;
    }
    if (status === "CANCELLED") {
      toast.success("Reserva cancelada correctamente.");
      return;
    }

    toast.success("Reserva actualizada correctamente.");
  }

  function handleClearFilters() {
    setQuery("");
    setStatusFilter("all");
    setPaymentFilter("all");
    setDatePreset("all");
    setCustomFrom("");
    setCustomTo("");
  }

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <ReservationsToolbar
          query={query}
          statusFilter={statusFilter}
          paymentFilter={paymentFilter}
          datePreset={datePreset}
          customFrom={customFrom}
          customTo={customTo}
          resultsCount={filteredReservations.length}
          totalCount={reservations.length}
          onQueryChange={setQuery}
          onStatusFilterChange={setStatusFilter}
          onPaymentFilterChange={setPaymentFilter}
          onDatePresetChange={setDatePreset}
          onCustomFromChange={setCustomFrom}
          onCustomToChange={setCustomTo}
          onClear={handleClearFilters}
          onCreate={() => setCreateOpen(true)}
        />

        <ReservationsTable
          reservations={filteredReservations}
          refreshing={refreshing}
          onViewReservation={(reservation) =>
            setSelectedReservationId(reservation.id)
          }
        />
      </section>

      <ReservationDetailsDrawer
        open={Boolean(selectedReservation)}
        reservation={selectedReservation}
        onClose={() => setSelectedReservationId(null)}
        onReservationUpdated={handleReservationUpdated}
      />

      <CreateReservationDrawer
        open={createOpen}
        rooms={rooms}
        onClose={() => setCreateOpen(false)}
        onCreated={handleReservationCreated}
      />
    </>
  );
}