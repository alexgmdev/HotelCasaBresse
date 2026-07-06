"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AdminRoomItem } from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";
import { RoomsTable } from "./rooms-table";
import { RoomFormDrawer } from "./room-form-drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type RoomsTableClientProps = {
  initialRooms: AdminRoomItem[];
};

type RoomFilterValue =
  | "all"
  | "active"
  | "inactive"
  | "with-images"
  | "without-images";

export function RoomsTableClient({
  initialRooms,
}: RoomsTableClientProps) {
  const [rooms, setRooms] = useState<AdminRoomItem[]>(initialRooms);
  const [refreshing, setRefreshing] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<RoomFilterValue>("all");

  const [roomToDelete, setRoomToDelete] =
    useState<AdminRoomItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const editingRoom = useMemo(
    () => rooms.find((room) => room.id === editingRoomId) ?? null,
    [rooms, editingRoomId]
  );

  const filteredRooms = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return rooms.filter((room) => {
      const matchesQuery =
        !normalizedQuery ||
        room.name.toLowerCase().includes(normalizedQuery) ||
        room.slug.toLowerCase().includes(normalizedQuery) ||
        (room.shortDescription ?? "")
          .toLowerCase()
          .includes(normalizedQuery) ||
        (room.description ?? "").toLowerCase().includes(normalizedQuery);

      const matchesFilter =
        statusFilter === "all"
          ? true
          : statusFilter === "active"
          ? room.isActive
          : statusFilter === "inactive"
          ? !room.isActive
          : statusFilter === "with-images"
          ? room.images.length > 0
          : room.images.length === 0;

      return matchesQuery && matchesFilter;
    });
  }, [rooms, query, statusFilter]);

  async function refreshRooms(nextEditingId?: string | null) {
    try {
      setRefreshing(true);
      const nextRooms = await dashboardApi.getAdminRooms();
      setRooms(nextRooms);

      if (typeof nextEditingId !== "undefined") {
        setEditingRoomId(nextEditingId);
      }
    } catch {
      toast.error("No se pudo refrescar la lista de habitaciones.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleCreated() {
    setCreateOpen(false);
    await refreshRooms(null);
    toast.success("Habitación creada correctamente.");
  }

  async function handleUpdated(roomId: string) {
    await refreshRooms(roomId);
    toast.success("Habitación actualizada correctamente.");
  }

  function handleRequestDelete(room: AdminRoomItem) {
    setRoomToDelete(room);
  }

  async function handleConfirmDelete() {
    if (!roomToDelete) return;

    try {
      setDeleting(true);
      await dashboardApi.deleteRoom(roomToDelete.id);
      await refreshRooms(null);
      toast.success("Habitación eliminada correctamente.");
      setRoomToDelete(null);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar la habitación."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <RoomsTable
        rooms={filteredRooms}
        refreshing={refreshing}
        query={query}
        statusFilter={statusFilter}
        onQueryChange={setQuery}
        onStatusFilterChange={setStatusFilter}
        onCreate={() => setCreateOpen(true)}
        onEdit={(room) => setEditingRoomId(room.id)}
        onDelete={handleRequestDelete}
      />

      <RoomFormDrawer
        open={createOpen}
        mode="create"
        room={null}
        onClose={() => setCreateOpen(false)}
        onSuccess={handleCreated}
      />

      <RoomFormDrawer
        open={Boolean(editingRoom)}
        mode="edit"
        room={editingRoom}
        onClose={() => setEditingRoomId(null)}
        onSuccess={() => {
          if (editingRoom) {
            return handleUpdated(editingRoom.id);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(roomToDelete)}
        title="Eliminar habitación"
        description={
          roomToDelete
            ? `Vas a eliminar la habitación "${roomToDelete.name}". Esta acción la sacará del inventario activo del sistema.`
            : ""
        }
        confirmLabel="Eliminar habitación"
        cancelLabel="Cancelar"
        loading={deleting}
        onCancel={() => {
          if (!deleting) setRoomToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}