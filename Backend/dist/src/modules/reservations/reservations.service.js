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
exports.ReservationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ReservationsService = class ReservationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    mapReservation(reservation) {
        const guests = (reservation.adults ?? 0) +
            (reservation.childrenFree ?? 0) +
            (reservation.childrenPaid ?? 0);
        return {
            id: reservation.id,
            roomId: reservation.roomId,
            checkIn: reservation.checkIn,
            checkOut: reservation.checkOut,
            nights: reservation.nights,
            adults: reservation.adults,
            childrenFree: reservation.childrenFree,
            childrenPaid: reservation.childrenPaid,
            extraGuests: reservation.extraGuests,
            guests,
            guestFirstName: reservation.group?.guestFirstName ?? '',
            guestLastName: reservation.group?.guestLastName ?? '',
            guestEmail: reservation.group?.guestEmail ?? '',
            guestPhone: reservation.group?.guestPhone ?? '',
            guestPhonePrefix: reservation.group?.guestPhonePrefix ?? null,
            nationality: reservation.group?.nationality ?? null,
            documentType: reservation.group?.documentType ?? null,
            documentNumber: reservation.group?.documentNumber ?? null,
            notes: reservation.group?.notes ?? null,
            subtotalCop: reservation.subtotalCop,
            taxesCop: reservation.taxesCop,
            totalCop: reservation.totalCop,
            currencyCode: reservation.group?.currencyCode ?? 'COP',
            status: reservation.status,
            paymentStatus: reservation.paymentStatus,
            cancelledAt: reservation.cancelledAt,
            createdAt: reservation.createdAt,
            updatedAt: reservation.updatedAt,
            room: reservation.room
                ? {
                    id: reservation.room.id,
                    name: reservation.room.name,
                    slug: reservation.room.slug,
                    capacity: reservation.room.capacity,
                    maxCapacity: reservation.room.maxCapacity,
                    basePriceCop: reservation.room.basePriceCop,
                    coverImage: reservation.room.images?.find((img) => img.isCover)?.url ??
                        reservation.room.images?.[0]?.url ??
                        null,
                    images: reservation.room.images ?? [],
                }
                : null,
        };
    }
    async create(createReservationDto) {
        const { roomId, checkIn, checkOut, adults, childrenFree = 0, childrenPaid = 0, guestFirstName, guestLastName, guestEmail, guestPhone, guestPhonePrefix, nationality, documentType, documentNumber, notes, } = createReservationDto;
        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            throw new common_1.BadRequestException('Invalid dates');
        }
        if (startDate >= endDate) {
            throw new common_1.BadRequestException('checkOut must be greater than checkIn');
        }
        const nights = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        const totalGuests = adults + childrenFree + childrenPaid;
        if (totalGuests <= 0) {
            throw new common_1.BadRequestException('Reservation must include at least one guest');
        }
        const created = await this.prisma.$transaction(async (tx) => {
            const room = await tx.room.findFirst({
                where: {
                    id: roomId,
                    isActive: true,
                    deletedAt: null,
                },
            });
            if (!room) {
                throw new common_1.NotFoundException('Room not found');
            }
            if (totalGuests > room.maxCapacity) {
                throw new common_1.BadRequestException(`Guest count exceeds room max capacity (${room.maxCapacity})`);
            }
            const conflictingReservation = await tx.reservation.findFirst({
                where: {
                    roomId,
                    cancelledAt: null,
                    status: {
                        in: ['PENDING', 'CONFIRMED', 'PAID'],
                    },
                    AND: [
                        { checkIn: { lt: endDate } },
                        { checkOut: { gt: startDate } },
                    ],
                },
            });
            if (conflictingReservation) {
                throw new common_1.BadRequestException('La habitación no se encuentra disponible en las fechas seleccionadas');
            }
            const blockedDates = await tx.availability.findMany({
                where: {
                    roomId,
                    date: {
                        gte: startDate,
                        lt: endDate,
                    },
                    isAvailable: false,
                },
            });
            if (blockedDates.length > 0) {
                throw new common_1.BadRequestException('Room has blocked dates in selected range');
            }
            const extraGuests = Math.max(totalGuests - room.capacity, 0);
            const basePriceCop = new client_1.Prisma.Decimal(room.basePriceCop).mul(nights);
            const extraGuestCop = new client_1.Prisma.Decimal(room.extraGuestFee ?? 0).mul(extraGuests * nights);
            const breakfastCop = new client_1.Prisma.Decimal(0);
            const discountCop = new client_1.Prisma.Decimal(0);
            const subtotalCop = basePriceCop
                .plus(extraGuestCop)
                .plus(breakfastCop)
                .minus(discountCop);
            const isTaxExempt = nationality?.toUpperCase() === 'FOREIGN';
            const taxesCop = isTaxExempt
                ? new client_1.Prisma.Decimal(0)
                : subtotalCop.mul(new client_1.Prisma.Decimal(0.19));
            const totalCop = subtotalCop.plus(taxesCop);
            const bookingRef = `BK-${Date.now()}`;
            const group = await tx.reservationGroup.create({
                data: {
                    bookingRef,
                    guestFirstName,
                    guestLastName,
                    guestEmail,
                    guestPhone,
                    guestPhonePrefix,
                    nationality,
                    documentType,
                    documentNumber,
                    notes,
                    totalCop,
                    currencyCode: 'COP',
                },
            });
            return tx.reservation.create({
                data: {
                    groupId: group.id,
                    roomId,
                    checkIn: startDate,
                    checkOut: endDate,
                    nights,
                    adults,
                    childrenFree,
                    childrenPaid,
                    extraGuests,
                    basePriceCop,
                    breakfastCop,
                    extraGuestCop,
                    discountCop,
                    subtotalCop,
                    taxesCop,
                    totalCop,
                    isTaxExempt,
                    status: 'PENDING',
                    paymentStatus: 'PENDING',
                },
                include: {
                    room: {
                        include: {
                            images: {
                                orderBy: [{ isCover: 'desc' }, { sortOrder: 'asc' }],
                            },
                        },
                    },
                    group: true,
                },
            });
        });
        return this.mapReservation(created);
    }
    async findAll() {
        const reservations = await this.prisma.reservation.findMany({
            where: {
                cancelledAt: null,
            },
            include: {
                room: {
                    include: {
                        images: {
                            orderBy: [{ isCover: 'desc' }, { sortOrder: 'asc' }],
                        },
                    },
                },
                group: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return reservations.map((reservation) => this.mapReservation(reservation));
    }
    async findOne(id) {
        const reservation = await this.prisma.reservation.findFirst({
            where: {
                id,
                cancelledAt: null,
            },
            include: {
                room: {
                    include: {
                        images: {
                            orderBy: [{ isCover: 'desc' }, { sortOrder: 'asc' }],
                        },
                    },
                },
                group: true,
            },
        });
        if (!reservation) {
            throw new common_1.NotFoundException('Reservation not found');
        }
        return this.mapReservation(reservation);
    }
    async cancel(id) {
        const reservation = await this.prisma.reservation.findFirst({
            where: {
                id,
                cancelledAt: null,
            },
        });
        if (!reservation) {
            throw new common_1.NotFoundException('Reservation not found');
        }
        const updated = await this.prisma.reservation.update({
            where: { id },
            data: {
                status: 'CANCELLED',
                cancelledAt: new Date(),
            },
            include: {
                room: {
                    include: {
                        images: {
                            orderBy: [{ isCover: 'desc' }, { sortOrder: 'asc' }],
                        },
                    },
                },
                group: true,
            },
        });
        return this.mapReservation(updated);
    }
    async updateStatus(id, dto) {
        const reservation = await this.prisma.reservation.findFirst({
            where: {
                id,
                cancelledAt: null,
            },
        });
        if (!reservation) {
            throw new common_1.NotFoundException('Reservation not found');
        }
        const updated = await this.prisma.reservation.update({
            where: { id },
            data: {
                status: dto.status,
                cancelledAt: dto.status === client_1.ReservationStatus.CANCELLED ? new Date() : null,
            },
            include: {
                room: {
                    include: {
                        images: {
                            orderBy: [{ isCover: 'desc' }, { sortOrder: 'asc' }],
                        },
                    },
                },
                group: true,
            },
        });
        return this.mapReservation(updated);
    }
};
exports.ReservationsService = ReservationsService;
exports.ReservationsService = ReservationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReservationsService);
//# sourceMappingURL=reservations.service.js.map