/**
 * Respuesta del endpoint GET /dashboard/stats
 *
 * Esta data alimenta las cards superiores del dashboard.
 */
export type DashboardStatsResponse = {
  range: {
    from: string;
    to: string;
  };
  inventory: {
    totalRooms: number;
    occupiedRoomsToday: number;
    blockedDatesCount: number;
    occupancyRate: number;
  };
  reservations: {
    activeReservations: number;
    checkInsToday: number;
    checkOutsToday: number;
  };
  revenue: {
    totalReservedRevenue: number;
    averageDailyRate: number;
    totalRoomNights: number;
  };
};

/**
 * Datos de una reserva incluida en el panel de hoy.
 * Aplica para arrivals, departures e inHouse.
 */
export type TodayReservation = {
  id: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  room: {
    id: string;
    name: string;
    slug: string;
  };
  status: string;
  paymentStatus: string;
};

/**
 * Reserva pendiente en el panel de hoy.
 * Igual a TodayReservation pero incluye createdAt.
 */
export type PendingReservation = TodayReservation & {
  createdAt: string;
};

/**
 * Mensaje de contacto nuevo.
 */
export type NewContactRequest = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
};

/**
 * Respuesta completa del endpoint GET /dashboard/today
 */
export type DashboardTodayResponse = {
  today: {
    date: string;
  };
  summary: {
    arrivalsCount: number;
    departuresCount: number;
    inHouseCount: number;
    pendingReservationsCount: number;
    newContactRequestsCount: number;
  };
  arrivals: TodayReservation[];
  departures: TodayReservation[];
  inHouse: TodayReservation[];
  pendingReservations: PendingReservation[];
  newContactRequests: NewContactRequest[];
};

/**
 * Bloque de reserva dentro del planning board.
 */
export type PlanningReservation = {
  id: string;
  type: "RESERVATION";
  status: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalCop: number;
  paymentStatus: string;
};

/**
 * Bloqueo manual de una fecha para una habitación.
 */
export type PlanningManualBlock = {
  id: string;
  type: "BLOCK";
  date: string;
  priceCop: string | number | null;
  minNights: number | null;
};

/**
 * Información resumida de una habitación dentro del planning.
 */
export type PlanningRoomLane = {
  room: {
    id: string;
    name: string;
    slug: string;
    capacity: number;
    basePriceCop: string | number;
    coverImage: string | null;
  };
  summary: {
    reservationCount: number;
    blockedCount: number;
  };
  reservations: PlanningReservation[];
  manualBlocks: PlanningManualBlock[];
};

/**
 * Respuesta del endpoint GET /dashboard/planning
 */
export type DashboardPlanningResponse = {
  range: {
    from: string;
    to: string;
    days: string[];
  };
  lanes: PlanningRoomLane[];
};

/**
 * Reserva devuelta por GET /reservations
 * según la forma actual del backend Nest + Prisma.
 */
export type ReservationListItem = {
  id: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  nights: number;

  adults: number;
  childrenFree: number;
  childrenPaid: number;
  extraGuests: number;
  guests: number;

  guestFirstName: string;
  guestLastName: string;
  guestEmail: string;
  guestPhone: string;
  guestPhonePrefix?: string | null;
  nationality: string | null;
  documentType?: string | null;
  documentNumber: string | null;
  notes: string | null;

  subtotalCop: string | number;
  taxesCop: string | number;
  totalCop: string | number;
  currencyCode: string;
  status: string;
  paymentStatus: string;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;

  room: {
    id: string;
    name: string;
    slug: string;
    capacity: number;
    maxCapacity?: number;
    basePriceCop: string | number;
    coverImage?: string | null;
    images?: {
      id: string;
      url: string;
      altText?: string | null;
      isCover?: boolean;
      sortOrder?: number;
    }[];
  } | null;
};

/**
 * Metadata de paginación para listados de reservas.
 */
export type ReservationsListMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/**
 * Respuesta del endpoint GET /reservations
 * usada por la tabla admin.
 */
export type ReservationsListResponse = {
  items: ReservationListItem[];
  meta: ReservationsListMeta;
};

/**
 * Habitación mínima para selectores y formularios admin.
 */
export type RoomOption = {
  id: string;
  name: string;
  slug: string;
  capacity: number;
  maxCapacity?: number;
  basePriceCop: string | number;
  isActive?: boolean;
};

/**
 * Payload para crear reserva desde admin.
 * Basado en CreateReservationDto del backend.
 */
export type CreateReservationPayload = {
  roomId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  childrenFree?: number;
  childrenPaid?: number;
  guestFirstName: string;
  guestLastName: string;
  guestEmail: string;
  guestPhone: string;
  guestPhonePrefix?: string;
  nationality?: string;
  documentType?: string;
  documentNumber?: string;
  notes?: string;
};

/**
 * Imagen de habitación.
 */
export type RoomImageItem = {
  id: string;
  url: string;
  alt: string | null;
  sortOrder: number;
  isCover: boolean;
  createdAt?: string;
};

/**
 * Habitación para el módulo admin.
 */
export type AdminRoomItem = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  capacity: number;
  basePriceCop: string | number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  images: RoomImageItem[];
};

/**
 * Payload para crear habitación.
 */
export type CreateRoomPayload = {
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  capacity: number;
  basePriceCop: number;
  isActive: boolean;
};

/**
 * Payload para editar habitación.
 */
export type UpdateRoomPayload = Partial<CreateRoomPayload>;

export type ReservationStatusFilter =
  | "all"
  | "pending"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled"
  | "no_show";

export type ReservationPaymentFilter =
  | "all"
  | "unpaid"
  | "partial"
  | "paid"
  | "refunded";

export type ReservationDatePreset =
  | "all"
  | "today"
  | "this-week"
  | "this-month"
  | "custom";

// ─── Rate Plans ───────────────────────────────────────────────────────────────

export type RatePlanItem = {
  id: string;
  roomId: string;
  name: string;
  includesBreakfast: boolean;
  breakfastPriceCop: string | number;
  isRefundable: boolean;
  cancellationHours: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateRatePlanPayload = {
  name: string;
  includesBreakfast: boolean;
  breakfastPriceCop: number;
  isRefundable: boolean;
  cancellationHours?: number | null;
  isActive: boolean;
};

export type UpdateRatePlanPayload = Partial<CreateRatePlanPayload>;

// ─── Availability ─────────────────────────────────────────────────────────────

export type AvailabilityItem = {
  id: string;
  roomId: string;
  date: string;
  isAvailable: boolean;
  priceCop: string | number | null;
  minNights: number | null;
  createdAt: string;
  updatedAt: string;
};

export type BlockRoomDatesPayload = {
  dates: string[];
  isAvailable?: boolean;
  priceCop?: number | null;
  minNights?: number | null;
};

export type RemoveRoomDatesPayload = {
  dates: string[];
};

// ─── Permissions & Staff Profiles ────────────────────────────────────────────

export type PermissionItem = {
  id: string;
  key: string;
  label: string;
  group: string;
  createdAt: string;
};

export type CapabilityKey =
  | "dashboard"
  | "reservations"
  | "rooms"
  | "availability"
  | "staff"
  | "contact";

export type CapabilityItem = {
  key: CapabilityKey;
  label: string;
  route: string;
  showInSidebar: boolean;
  baselinePermissionKeys: string[];
  optionalPermissionKeys: string[];
};

export type CapabilitiesMap = Record<CapabilityKey, CapabilityItem>;

export type StaffProfileItem = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  capabilityKeys: CapabilityKey[];
  createdAt: string;
  updatedAt: string;
  permissions: {
    profileId: string;
    permissionId: string;
    permission: PermissionItem;
  }[];
  _count: { users: number };
};

export type CreateStaffProfilePayload = {
  name: string;
  description?: string;
  isActive?: boolean;
  capabilityKeys: CapabilityKey[];
  extraPermissionKeys?: string[];
};

export type UpdateStaffProfilePayload = {
  name?: string;
  description?: string;
  isActive?: boolean;
  capabilityKeys?: CapabilityKey[];
  extraPermissionKeys?: string[];
};

// ─── Users ────────────────────────────────────────────────────────────────────

export type AdminUserItem = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  phonePrefix: string | null;
  isActive: boolean;
  isSuperAdmin: boolean;
  staffProfileId: string | null;
  createdAt: string;
  updatedAt: string;
  staffProfile: {
    id: string;
    name: string;
    isActive: boolean;
  } | null;
};

export type CreateUserPayload = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  staffProfileId?: string;
  phone?: string;
  phonePrefix?: string;
};

export type UpdateUserPayload = {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  staffProfileId?: string | null;
  phone?: string;
  phonePrefix?: string;
  isActive?: boolean;
};