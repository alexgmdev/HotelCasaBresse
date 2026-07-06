export type CapabilityKey =
  | 'dashboard'
  | 'reservations'
  | 'rooms'
  | 'availability'
  | 'staff';

export type CapabilityConfig = {
  label: string;
  route: string;
  showInSidebar: boolean;
  baseline: string[];
  optionalPermissions: string[];
};