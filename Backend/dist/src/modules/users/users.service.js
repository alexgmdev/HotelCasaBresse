"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
const prisma_service_1 = require("../../prisma/prisma.service");
const USER_SELECT = {
    id: true,
    firstName: true,
    lastName: true,
    email: true,
    phone: true,
    phonePrefix: true,
    isActive: true,
    isSuperAdmin: true,
    staffProfileId: true,
    createdAt: true,
    updatedAt: true,
    staffProfile: {
        select: {
            id: true,
            name: true,
            isActive: true,
        },
    },
};
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        return this.prisma.user.findMany({
            where: { deletedAt: null },
            select: USER_SELECT,
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id) {
        const user = await this.prisma.user.findFirst({
            where: { id, deletedAt: null },
            select: USER_SELECT,
        });
        if (!user)
            throw new common_1.NotFoundException('Usuario no encontrado.');
        return user;
    }
    async create(dto) {
        const existing = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (existing) {
            throw new common_1.BadRequestException('Ya existe un usuario con ese correo.');
        }
        if (dto.staffProfileId) {
            const profile = await this.prisma.staffProfile.findFirst({
                where: { id: dto.staffProfileId, isActive: true },
            });
            if (!profile) {
                throw new common_1.BadRequestException('Perfil de staff no encontrado.');
            }
        }
        const passwordHash = await bcrypt.hash(dto.password, 12);
        return this.prisma.user.create({
            data: {
                firstName: dto.firstName,
                lastName: dto.lastName,
                email: dto.email,
                passwordHash,
                phone: dto.phone,
                phonePrefix: dto.phonePrefix,
                staffProfileId: dto.staffProfileId ?? null,
                isActive: true,
                isSuperAdmin: false,
            },
            select: USER_SELECT,
        });
    }
    async update(id, dto) {
        const user = await this.prisma.user.findFirst({
            where: { id, deletedAt: null },
        });
        if (!user)
            throw new common_1.NotFoundException('Usuario no encontrado.');
        if (user.isSuperAdmin) {
            throw new common_1.BadRequestException('No se puede modificar el superadmin desde este endpoint.');
        }
        if (dto.email && dto.email !== user.email) {
            const existing = await this.prisma.user.findUnique({
                where: { email: dto.email },
            });
            if (existing) {
                throw new common_1.BadRequestException('Ya existe un usuario con ese correo.');
            }
        }
        const passwordHash = dto.password
            ? await bcrypt.hash(dto.password, 12)
            : undefined;
        return this.prisma.user.update({
            where: { id },
            data: {
                ...(dto.firstName && { firstName: dto.firstName }),
                ...(dto.lastName && { lastName: dto.lastName }),
                ...(dto.email && { email: dto.email }),
                ...(passwordHash && { passwordHash }),
                ...(dto.phone !== undefined && { phone: dto.phone }),
                ...(dto.phonePrefix !== undefined && { phonePrefix: dto.phonePrefix }),
                ...(dto.staffProfileId !== undefined && {
                    staffProfileId: dto.staffProfileId,
                }),
                ...(dto.isActive !== undefined && { isActive: dto.isActive }),
            },
            select: USER_SELECT,
        });
    }
    async remove(id) {
        const user = await this.prisma.user.findFirst({
            where: { id, deletedAt: null },
        });
        if (!user)
            throw new common_1.NotFoundException('Usuario no encontrado.');
        if (user.isSuperAdmin) {
            throw new common_1.BadRequestException('No se puede eliminar al superadmin.');
        }
        return this.prisma.user.update({
            where: { id },
            data: { deletedAt: new Date() },
            select: USER_SELECT,
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map