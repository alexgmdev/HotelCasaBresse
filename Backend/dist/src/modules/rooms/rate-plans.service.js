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
exports.RatePlansService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let RatePlansService = class RatePlansService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async assertRoomExists(roomId) {
        const room = await this.prisma.room.findFirst({
            where: { id: roomId, deletedAt: null },
        });
        if (!room)
            throw new common_1.NotFoundException('Room not found');
    }
    async findAll(roomId) {
        await this.assertRoomExists(roomId);
        return this.prisma.ratePlan.findMany({
            where: { roomId },
            orderBy: { createdAt: 'asc' },
        });
    }
    async findOne(roomId, id) {
        await this.assertRoomExists(roomId);
        const plan = await this.prisma.ratePlan.findFirst({
            where: { id, roomId },
        });
        if (!plan)
            throw new common_1.NotFoundException('Rate plan not found');
        return plan;
    }
    async create(roomId, dto) {
        await this.assertRoomExists(roomId);
        return this.prisma.ratePlan.create({
            data: {
                roomId,
                name: dto.name,
                includesBreakfast: dto.includesBreakfast,
                breakfastPriceCop: dto.breakfastPriceCop,
                isRefundable: dto.isRefundable,
                cancellationHours: dto.cancellationHours ?? null,
                isActive: dto.isActive ?? true,
            },
        });
    }
    async update(roomId, id, dto) {
        await this.findOne(roomId, id);
        return this.prisma.ratePlan.update({
            where: { id },
            data: {
                ...(dto.name !== undefined && { name: dto.name }),
                ...(dto.includesBreakfast !== undefined && {
                    includesBreakfast: dto.includesBreakfast,
                }),
                ...(dto.breakfastPriceCop !== undefined && {
                    breakfastPriceCop: dto.breakfastPriceCop,
                }),
                ...(dto.isRefundable !== undefined && {
                    isRefundable: dto.isRefundable,
                }),
                ...(dto.cancellationHours !== undefined && {
                    cancellationHours: dto.cancellationHours,
                }),
                ...(dto.isActive !== undefined && { isActive: dto.isActive }),
            },
        });
    }
    async remove(roomId, id) {
        await this.findOne(roomId, id);
        return this.prisma.ratePlan.delete({
            where: { id },
        });
    }
};
exports.RatePlansService = RatePlansService;
exports.RatePlansService = RatePlansService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], RatePlansService);
//# sourceMappingURL=rate-plans.service.js.map