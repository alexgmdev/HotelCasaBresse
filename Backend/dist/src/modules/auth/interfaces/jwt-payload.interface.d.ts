export interface JwtPayload {
    sub: string;
    email: string;
    isSuperAdmin: boolean;
    staffProfileId: string | null;
    permissions: string[];
}
