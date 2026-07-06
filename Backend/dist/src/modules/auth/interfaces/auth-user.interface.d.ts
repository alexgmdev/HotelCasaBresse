export interface AuthUser {
    id: string;
    email: string;
    isSuperAdmin: boolean;
    staffProfileId: string | null;
    capabilityKeys: string[];
    permissions: string[];
}
