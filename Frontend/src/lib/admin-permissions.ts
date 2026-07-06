export type AdminMe = {
  id: string;
  email: string;
  isSuperAdmin: boolean;
  staffProfileId: string | null;
  capabilityKeys?: string[];
  permissions?: string[];
};

function getCapabilityKeys(user: AdminMe) {
  return user.capabilityKeys ?? [];
}

export function canAccessDashboard(user: AdminMe) {
  return user.isSuperAdmin || getCapabilityKeys(user).includes("dashboard");
}

export function getDefaultAdminRoute(user: AdminMe) {
  const capabilityKeys = getCapabilityKeys(user);

  if (user.isSuperAdmin) return "/admin/dashboard";
  if (capabilityKeys.includes("dashboard")) return "/admin/dashboard";
  if (capabilityKeys.includes("reservations")) return "/admin/reservations";
  if (capabilityKeys.includes("rooms")) return "/admin/rooms";
  if (capabilityKeys.includes("availability")) return "/admin/availability";
  if (capabilityKeys.includes("contact")) return "/admin/messages";
  if (capabilityKeys.includes("staff")) return "/admin/users";
  return "/admin/login";
}