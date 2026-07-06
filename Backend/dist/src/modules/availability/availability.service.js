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
exports.AvailabilityService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const common_2 = require("@nestjs/common");
let AvailabilityService = class AvailabilityService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async checkAvailability(checkIn, checkOut, guests) {
        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            throw new common_1.BadRequestException('Invalid dates');
        }
        if (startDate >= endDate) {
            throw new common_1.BadRequestException('checkOut must be greater than checkIn');
        }
        const nights = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        const rooms = await this.prisma.room.findMany({
            where: {
                isActive: true,
                deletedAt: null,
                ...(guests ? { capacity: { gte: guests } } : {}),
            },
            include: {
                images: {
                    orderBy: [{ isCover: 'desc' }, { sortOrder: 'asc' }],
                },
                availability: {
                    where: {
                        date: {
                            gte: startDate,
                            lt: endDate,
                        },
                    },
                },
                reservations: {
                    where: {
                        cancelledAt: null,
                        status: {
                            in: ['PENDING', 'CONFIRMED', 'PAID'],
                        },
                        AND: [
                            {
                                checkIn: {
                                    lt: endDate,
                                },
                            },
                            {
                                checkOut: {
                                    gt: startDate,
                                },
                            },
                        ],
                    },
                    select: {
                        id: true,
                        checkIn: true,
                        checkOut: true,
                        status: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return rooms.map((room) => {
            const hasReservationConflict = room.reservations.length > 0;
            const blockedDates = room.availability.filter((item) => item.isAvailable === false);
            const hasManualBlocks = blockedDates.length > 0;
            const available = !hasReservationConflict && !hasManualBlocks;
            return {
                id: room.id,
                name: room.name,
                slug: room.slug,
                description: room.description,
                shortDesc: room.shortDesc,
                basePriceCop: room.basePriceCop,
                capacity: room.capacity,
                beds: room.beds,
                bathrooms: room.bathrooms,
                sizeM2: room.sizeM2,
                coverImage: room.images.find((img) => img.isCover)?.url ?? room.images[0]?.url ?? null,
                images: room.images,
                available,
                availabilityReason: available
                    ? 'AVAILABLE'
                    : hasReservationConflict
                        ? 'RESERVATION_CONFLICT'
                        : 'MANUALLY_BLOCKED',
                blockedDates,
                conflictingReservations: room.reservations,
                nights,
                estimatedTotalCop: Number(room.basePriceCop) * nights,
            };
        });
    }
    async getRoomCalendar(roomId) {
        const room = await this.prisma.room.findFirst({
            where: {
                id: roomId,
                deletedAt: null,
            },
        });
        if (!room) {
            throw new common_2.NotFoundException('Room not found');
        }
        return this.prisma.availability.findMany({
            where: { roomId },
            orderBy: {
                date: 'asc',
            },
        });
    }
    async blockRoomDates(roomId, dto) {
        const room = await this.prisma.room.findFirst({
            where: {
                id: roomId,
                deletedAt: null,
            },
        });
        if (!room) {
            throw new common_2.NotFoundException('Room not found');
        }
        const results = [];
        for (const dateString of dto.dates) {
            const date = new Date(dateString);
            const item = await this.prisma.availability.upsert({
                where: {
                    roomId_date: {
                        roomId,
                        date,
                    },
                },
                update: {
                    isAvailable: dto.isAvailable ?? false,
                    priceCop: dto.priceCop,
                    minNights: dto.minNights,
                },
                create: {
                    roomId,
                    date,
                    isAvailable: dto.isAvailable ?? false,
                    priceCop: dto.priceCop,
                    minNights: dto.minNights,
                },
            });
            results.push(item);
        }
        return results;
    }
    async removeRoomDates(roomId, dto) {
        const room = await this.prisma.room.findFirst({
            where: {
                id: roomId,
                deletedAt: null,
            },
        });
        if (!room) {
            throw new common_2.NotFoundException('Room not found');
        }
        const dates = dto.dates.map((dateString) => new Date(dateString));
        return this.prisma.availability.deleteMany({
            where: {
                roomId,
                date: {
                    in: dates,
                },
            },
        });
    }
};
exports.AvailabilityService = AvailabilityService;
exports.AvailabilityService = AvailabilityService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AvailabilityService);
//# sourceMappingURL=availability.service.js.map