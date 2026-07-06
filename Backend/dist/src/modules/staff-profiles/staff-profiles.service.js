"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffProfilesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const capability_map_1 = require("../auth/constants/capability-map");
const resolve_permissions_1 = require("../auth/utils/resolve-permissions");
let StaffProfilesService = class StaffProfilesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        const profiles = await this.prisma.staffProfile.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                permissions: {
                    include: { permission: true },
                },
                users: {
                    where: {
                        deletedAt: null,
                    },
                    select: {
                        id: true,
                    },
                },
            },
        });
        return profiles.map((profile) => ({
            ...profile,
            _count: {
                users: profile.users.length,
            },
        }));
    }
    async findOne(id) {
        const profile = await this.prisma.staffProfile.findUnique({
            where: { id },
            include: {
                permissions: {
                    include: { permission: true },
                },
                users: {
                    where: {
                        deletedAt: null,
                    },
                    select: {
                        id: true,
                    },
                },
            },
        });
        if (!profile)
            throw new common_1.NotFoundException('Perfil no encontrado.');
        return {
            ...profile,
            _count: {
                users: profile.users.length,
            },
        };
    }
    async findAllPermissions() {
        return this.prisma.permission.findMany({
            orderBy: [{ group: 'asc' }, { label: 'asc' }],
        });
    }
    async findAllCapabilities() {
        return capability_map_1.CAPABILITY_MAP;
    }
    async resolvePermissionIds(capabilityKeys, extraPermissionKeys) {
        const invalidCapability = capabilityKeys.find((key) => !(key in capability_map_1.CAPABILITY_MAP));
        if (invalidCapability) {
            throw new common_1.BadRequestException(`Capacidad inválida: ${invalidCapability}`);
        }
        const finalPermissionKeys = (0, resolve_permissions_1.resolvePermissionKeysFromCapabilities)(capabilityKeys, extraPermissionKeys);
        const permissions = await this.prisma.permission.findMany({
            where: { key: { in: finalPermissionKeys } },
        });
        if (permissions.length !== finalPermissionKeys.length) {
            const foundKeys = new Set(permissions.map((p) => p.key));
            const missing = finalPermissionKeys.filter((key) => !foundKeys.has(key));
            throw new common_1.BadRequestException(`Uno o más permisos no existen: ${missing.join(', ')}`);
        }
        return permissions.map((permission) => permission.id);
    }
    async create(dto) {
        const permissionIds = await this.resolvePermissionIds(dto.capabilityKeys, dto.extraPermissionKeys ?? []);
        return this.prisma.staffProfile.create({
            data: {
                name: dto.name,
                description: dto.description,
                isActive: dto.isActive ?? true,
                capabilityKeys: dto.capabilityKeys,
                permissions: {
                    create: permissionIds.map((permissionId) => ({ permissionId })),
                },
            },
            include: {
                permissions: { include: { permission: true } },
                _count: { select: { users: true } },
            },
        });
    }
    async update(id, dto) {
        const profile = await this.prisma.staffProfile.findUnique({
            where: { id },
        });
        if (!profile)
            throw new common_1.NotFoundException('Perfil no encontrado.');
        if (dto.capabilityKeys !== undefined || dto.extraPermissionKeys !== undefined) {
            const permissionIds = await this.resolvePermissionIds(dto.capabilityKeys ?? profile.capabilityKeys ?? [], dto.extraPermissionKeys ?? []);
            await this.prisma.$transaction([
                this.prisma.staffProfilePermission.deleteMany({
                    where: { profileId: id },
                }),
                this.prisma.staffProfilePermission.createMany({
                    data: permissionIds.map((permissionId) => ({
                        profileId: id,
                        permissionId,
                    })),
                }),
            ]);
        }
        return this.prisma.staffProfile.update({
            where: { id },
            data: {
                ...(dto.name !== undefined && { name: dto.name }),
                ...(dto.description !== undefined && { description: dto.description }),
                ...(dto.isActive !== undefined && { isActive: dto.isActive }),
                ...(dto.capabilityKeys !== undefined && {
                    capabilityKeys: dto.capabilityKeys,
                }),
            },
            include: {
                permissions: { include: { permission: true } },
                _count: { select: { users: true } },
            },
        });
    }
    async remove(id) {
        const profile = await this.prisma.staffProfile.findUnique({
            where: { id },
            include: {
                users: {
                    where: {
                        deletedAt: null,
                    },
                    select: {
                        id: true,
                    },
                },
            },
        });
        if (!profile)
            throw new common_1.NotFoundException('Perfil no encontrado.');
        if (profile.users.length > 0) {
            throw new common_1.BadRequestException(`Este perfil tiene ${profile.users.length} usuario(s) asignado(s). Reasígnalos antes de eliminar.`);
        }
        return this.prisma.staffProfile.delete({ where: { id } });
    }
};
exports.StaffProfilesService = StaffProfilesService;
exports.StaffProfilesService = StaffProfilesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StaffProfilesService);
//# sourceMappingURL=staff-profiles.service.js.map