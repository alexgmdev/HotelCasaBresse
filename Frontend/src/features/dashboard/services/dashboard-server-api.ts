import "server-only";
import { cookies } from "next/headers";
import {
  AdminRoomItem,
  DashboardPlanningResponse,
  DashboardStatsResponse,
  DashboardTodayResponse,
  ReservationListItem,
  RoomOption,
  AdminUserItem,
  StaffProfileItem,
  PermissionItem,
  CapabilitiesMap,
} from "../types/dashboard.types";

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1";

const ADMIN_AUTH_COOKIE = "admin_access_token";

async function serverApiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_AUTH_COOKIE)?.value;

  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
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

export const dashboardServerApi = {
  getStats(from?: string, to?: string) {
    const search = new URLSearchParams();

    if (from) search.set("from", from);
    if (to) search.set("to", to);

    const query = search.toString();

    return serverApiFetch<DashboardStatsResponse>(
      `/dashboard/stats${query ? `?${query}` : ""}`
    );
  },

  getToday() {
    return serverApiFetch<DashboardTodayResponse>("/dashboard/today");
  },

  getPlanning(from?: string, to?: string) {
    const search = new URLSearchParams();

    if (from) search.set("from", from);
    if (to) search.set("to", to);

    const query = search.toString();

    return serverApiFetch<DashboardPlanningResponse>(
      `/dashboard/planning${query ? `?${query}` : ""}`
    );
  },

  getReservations() {
    return serverApiFetch<ReservationListItem[]>("/reservations");
  },

  listReservations() {
    return serverApiFetch<ReservationListItem[]>("/reservations");
  },

  getRoomsForReservation() {
    return serverApiFetch<RoomOption[]>("/rooms/admin/all");
  },

  getAdminRooms() {
    return serverApiFetch<AdminRoomItem[]>("/rooms/admin/all");
  },

  getMe() {
  return serverApiFetch<{
    id: string;
    email: string;
    isSuperAdmin: boolean;
    staffProfileId: string | null;
    capabilityKeys: string[];
    permissions: string[];
  }>("/auth/me");
},

  getUsers() {
    return serverApiFetch<AdminUserItem[]>("/users");
  },

  getStaffProfiles() {
    return serverApiFetch<StaffProfileItem[]>("/staff-profiles");
  },

  getAllPermissions() {
    return serverApiFetch<PermissionItem[]>("/staff-profiles/permissions");
  },

  getCapabilities() {
    return serverApiFetch<CapabilitiesMap>("/staff-profiles/capabilities");
  },
};