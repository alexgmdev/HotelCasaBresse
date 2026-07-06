import { StaffProfilesService } from './staff-profiles.service';
import { CreateStaffProfileDto } from './dto/create-staff-profile.dto';
import { UpdateStaffProfileDto } from './dto/update-staff-profile.dto';
export declare class StaffProfilesController {
    private readonly staffProfilesService;
    constructor(staffProfilesService: StaffProfilesService);
    findAll(): Promise<{
        _count: {
            users: number;
        };
        permissions: ({
            permission: {
                id: string;
                key: string;
                label: string;
                group: string;
                createdAt: Date;
            };
        } & {
            profileId: string;
            permissionId: string;
        })[];
        users: {
            id: string;
        }[];
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        capabilityKeys: string[];
    }[]>;
    findAllPermissions(): Promise<{
        id: string;
        key: string;
        label: string;
        group: string;
        createdAt: Date;
    }[]>;
    findAllCapabilities(): Promise<{
        readonly dashboard: {
            readonly key: "dashboard";
            readonly label: "Dashboard";
            readonly route: "/admin/dashboard";
            readonly showInSidebar: true;
            readonly baselinePermissionKeys: readonly ["reservations:read", "availability:read", "rooms:read"];
            readonly optionalPermissionKeys: readonly [];
        };
        readonly reservations: {
            readonly key: "reservations";
            readonly label: "Reservas";
            readonly route: "/admin/reservations";
            readonly showInSidebar: true;
            readonly baselinePermissionKeys: readonly ["reservations:read", "rooms:read"];
            readonly optionalPermissionKeys: readonly ["reservations:write", "reservations:status", "reservations:cancel"];
        };
        readonly rooms: {
            readonly key: "rooms";
            readonly label: "Habitaciones";
            readonly route: "/admin/rooms";
            readonly showInSidebar: true;
            readonly baselinePermissionKeys: readonly ["rooms:read"];
            readonly optionalPermissionKeys: readonly ["rooms:write", "rooms:delete", "rooms:images"];
        };
        readonly availability: {
            readonly key: "availability";
            readonly label: "Disponibilidad";
            readonly route: "/admin/availability";
            readonly showInSidebar: true;
            readonly baselinePermissionKeys: readonly ["availability:read"];
            readonly optionalPermissionKeys: readonly [];
        };
        readonly staff: {
            readonly key: "staff";
            readonly label: "Personal";
            readonly route: "/admin/users";
            readonly showInSidebar: true;
            readonly baselinePermissionKeys: readonly ["staff:read"];
            readonly optionalPermissionKeys: readonly ["staff:write"];
        };
        readonly contact: {
            readonly key: "contact";
            readonly label: "Mensajes";
            readonly route: "/admin/messages";
            readonly showInSidebar: true;
            readonly baselinePermissionKeys: readonly ["contact:read"];
            readonly optionalPermissionKeys: readonly [];
        };
    }>;
    findOne(id: string): Promise<{
        _count: {
            users: number;
        };
        permissions: ({
            permission: {
                id: string;
                key: string;
                label: string;
                group: string;
                createdAt: Date;
            };
        } & {
            profileId: string;
            permissionId: string;
        })[];
        users: {
            id: string;
        }[];
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        capabilityKeys: string[];
    }>;
    create(dto: CreateStaffProfileDto): Promise<{
        _count: {
            users: number;
        };
        permissions: ({
            permission: {
                id: string;
                key: string;
                label: string;
                group: string;
                createdAt: Date;
            };
        } & {
            profileId: string;
            permissionId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        capabilityKeys: string[];
    }>;
    update(id: string, dto: UpdateStaffProfileDto): Promise<{
        _count: {
            users: number;
        };
        permissions: ({
            permission: {
                id: string;
                key: string;
                label: string;
                group: string;
                createdAt: Date;
            };
        } & {
            profileId: string;
            permissionId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        capabilityKeys: string[];
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        description: string | null;
        capabilityKeys: string[];
    }>;
}
