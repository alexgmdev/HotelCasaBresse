import {
  AdminRoomItem,
  CreateReservationPayload,
  CreateRoomPayload,
  DashboardPlanningResponse,
  DashboardStatsResponse,
  DashboardTodayResponse,
  ReservationListItem,
  RoomImageItem,
  RoomOption,
  UpdateRoomPayload,
  RatePlanItem,
  CreateRatePlanPayload,
  UpdateRatePlanPayload,
  AvailabilityItem,
  BlockRoomDatesPayload,
  RemoveRoomDatesPayload,
  PermissionItem,
  StaffProfileItem,
  AdminUserItem,
  CreateUserPayload,
  UpdateUserPayload,
  CreateStaffProfilePayload,
  UpdateStaffProfilePayload,
  CapabilitiesMap,
} from "../types/dashboard.types";

const API_URL = "";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const isFormData = init?.body instanceof FormData;

  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...init,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `API error: ${response.status} ${response.statusText}`;

    try {
      const body = await response.json();
      if (body?.message) {
        message = Array.isArray(body.message)
          ? body.message.join(", ")
          : body.message;
      }
    } catch {}

    throw new Error(message);
  }

  return response.json();
}

export const dashboardApi = {
  getStats(from?: string, to?: string) {
    const search = new URLSearchParams();
    if (from) search.set("from", from);
    if (to) search.set("to", to);
    const query = search.toString();

    return apiFetch<DashboardStatsResponse>(
      `/api/admin/dashboard/stats${query ? `?${query}` : ""}`
    );
  },

  getToday() {
    return apiFetch<DashboardTodayResponse>("/api/admin/dashboard/today");
  },

  getPlanning(from?: string, to?: string) {
    const search = new URLSearchParams();
    if (from) search.set("from", from);
    if (to) search.set("to", to);
    const query = search.toString();

    return apiFetch<DashboardPlanningResponse>(
      `/api/admin/dashboard/planning${query ? `?${query}` : ""}`
    );
  },

  getReservations() {
    return apiFetch<ReservationListItem[]>("/api/admin/reservations");
  },

  listReservations() {
    return apiFetch<ReservationListItem[]>("/api/admin/reservations");
  },

  getRoomsForReservation() {
    return apiFetch<RoomOption[]>("/api/admin/rooms");
  },

  createReservation(payload: CreateReservationPayload) {
    return apiFetch<ReservationListItem>("/api/admin/reservations", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateReservationStatus(id: string, status: string) {
    return apiFetch<ReservationListItem>(`/api/admin/reservations/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  cancelReservation(id: string) {
    return apiFetch<ReservationListItem>(`/api/admin/reservations/${id}/cancel`, {
      method: "PATCH",
    });
  },

  getAdminRooms() {
    return apiFetch<AdminRoomItem[]>("/api/admin/rooms");
  },

  createRoom(payload: CreateRoomPayload) {
    return apiFetch<AdminRoomItem>("/api/admin/rooms", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateRoom(id: string, payload: UpdateRoomPayload) {
    return apiFetch<AdminRoomItem>(`/api/admin/rooms/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  deleteRoom(id: string) {
    return apiFetch<AdminRoomItem>(`/api/admin/rooms/${id}`, {
      method: "DELETE",
    });
  },

  getRoomImages(roomId: string) {
    return apiFetch<RoomImageItem[]>(`/api/admin/rooms/${roomId}/images`);
  },

  uploadRoomImage(params: {
    roomId: string;
    file: File;
    alt?: string;
    sortOrder?: number;
    isCover?: boolean;
  }) {
    const formData = new FormData();
    formData.append("file", params.file);

    if (params.alt) formData.append("alt", params.alt);
    if (typeof params.sortOrder !== "undefined") {
      formData.append("sortOrder", String(params.sortOrder));
    }
    if (typeof params.isCover !== "undefined") {
      formData.append("isCover", String(params.isCover));
    }

    return apiFetch(`/api/admin/rooms/${params.roomId}/images`, {
      method: "POST",
      body: formData,
    });
  },

  setRoomCoverImage(roomId: string, imageId: string) {
    return apiFetch<RoomImageItem>(
      `/api/admin/rooms/${roomId}/images/${imageId}/cover`,
      { method: "PATCH" }
    );
  },

  deleteRoomImage(roomId: string, imageId: string) {
    return apiFetch<RoomImageItem>(
      `/api/admin/rooms/${roomId}/images/${imageId}`,
      { method: "DELETE" }
    );
  },

  updateRoomImage(
    roomId: string,
    imageId: string,
    payload: { alt?: string; sortOrder?: number }
  ) {
    return apiFetch<RoomImageItem>(
      `/api/admin/rooms/${roomId}/images/${imageId}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },
  // ─── Rate Plans ───────────────────────────────────────────────────────────────

getRatePlans(roomId: string) {
  return apiFetch<RatePlanItem[]>(`/api/admin/rooms/${roomId}/rate-plans`);
},

createRatePlan(roomId: string, payload: CreateRatePlanPayload) {
  return apiFetch<RatePlanItem>(`/api/admin/rooms/${roomId}/rate-plans`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
},

updateRatePlan(roomId: string, id: string, payload: UpdateRatePlanPayload) {
  return apiFetch<RatePlanItem>(`/api/admin/rooms/${roomId}/rate-plans/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
},

deleteRatePlan(roomId: string, id: string) {
  return apiFetch<RatePlanItem>(`/api/admin/rooms/${roomId}/rate-plans/${id}`, {
    method: "DELETE",
  });
},
// ─── Availability ─────────────────────────────────────────────────────────────

getRoomCalendar(roomId: string) {
  return apiFetch<AvailabilityItem[]>(
    `/api/admin/availability/room/${roomId}`
  );
},

blockRoomDates(roomId: string, payload: BlockRoomDatesPayload) {
  return apiFetch<AvailabilityItem[]>(
    `/api/admin/availability/room/${roomId}/block`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
},

removeRoomDates(roomId: string, payload: RemoveRoomDatesPayload) {
  return apiFetch<{ count: number }>(
    `/api/admin/availability/room/${roomId}/block`,
    {
      method: "DELETE",
      body: JSON.stringify(payload),
    }
  );
},
// ─── Users ────────────────────────────────────────────────────────────────────

getUsers() {
  return apiFetch<AdminUserItem[]>("/api/admin/users");
},

createUser(payload: CreateUserPayload) {
  return apiFetch<AdminUserItem>("/api/admin/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
},

updateUser(id: string, payload: UpdateUserPayload) {
  return apiFetch<AdminUserItem>(`/api/admin/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
},

deleteUser(id: string) {
  return apiFetch<AdminUserItem>(`/api/admin/users/${id}`, {
    method: "DELETE",
  });
},

// ─── Staff Profiles ───────────────────────────────────────────────────────────

// ─── Staff Profiles ───────────────────────────────────────────────────────────

getStaffProfiles() {
  return apiFetch<StaffProfileItem[]>("/api/admin/staff-profiles");
},

getAllPermissions() {
  return apiFetch<PermissionItem[]>("/api/admin/staff-profiles/permissions");
},

getCapabilities() {
  return apiFetch<CapabilitiesMap>("/api/admin/staff-profiles/capabilities");
},

createStaffProfile(payload: CreateStaffProfilePayload) {
  return apiFetch<StaffProfileItem>("/api/admin/staff-profiles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
},

updateStaffProfile(id: string, payload: UpdateStaffProfilePayload) {
  return apiFetch<StaffProfileItem>(`/api/admin/staff-profiles/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
},

deleteStaffProfile(id: string) {
  return apiFetch<StaffProfileItem>(`/api/admin/staff-profiles/${id}`, {
    method: "DELETE",
  });
},
};