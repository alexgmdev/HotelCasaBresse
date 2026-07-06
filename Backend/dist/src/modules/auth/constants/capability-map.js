"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CAPABILITY_MAP = void 0;
exports.CAPABILITY_MAP = {
    dashboard: {
        key: 'dashboard',
        label: 'Dashboard',
        route: '/admin/dashboard',
        showInSidebar: true,
        baselinePermissionKeys: [
            'reservations:read',
            'availability:read',
            'rooms:read',
        ],
        optionalPermissionKeys: [],
    },
    reservations: {
        key: 'reservations',
        label: 'Reservas',
        route: '/admin/reservations',
        showInSidebar: true,
        baselinePermissionKeys: ['reservations:read', 'rooms:read'],
        optionalPermissionKeys: [
            'reservations:write',
            'reservations:status',
            'reservations:cancel',
        ],
    },
    rooms: {
        key: 'rooms',
        label: 'Habitaciones',
        route: '/admin/rooms',
        showInSidebar: true,
        baselinePermissionKeys: ['rooms:read'],
        optionalPermissionKeys: [
            'rooms:write',
            'rooms:delete',
            'rooms:images',
        ],
    },
    availability: {
        key: 'availability',
        label: 'Disponibilidad',
        route: '/admin/availability',
        showInSidebar: true,
        baselinePermissionKeys: ['availability:read'],
        optionalPermissionKeys: [],
    },
    staff: {
        key: 'staff',
        label: 'Personal',
        route: '/admin/users',
        showInSidebar: true,
        baselinePermissionKeys: ['staff:read'],
        optionalPermissionKeys: ['staff:write'],
    },
    contact: {
        key: 'contact',
        label: 'Mensajes',
        route: '/admin/messages',
        showInSidebar: true,
        baselinePermissionKeys: ['contact:read'],
        optionalPermissionKeys: [],
    },
};
//# sourceMappingURL=capability-map.js.map