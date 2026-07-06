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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let DashboardService = class DashboardService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    buildDateRange(from, to) {
        const days = [];
        const cursor = new Date(from);
        while (cursor < to) {
            days.push(cursor.toISOString());
            cursor.setUTCDate(cursor.getUTCDate() + 1);
        }
        return days;
    }
    async getPlanning(from, to, roomId) {
        const startDate = new Date(from);
        const endDate = new Date(to);
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            throw new common_1.BadRequestException('Invalid dates');
        }
        if (startDate >= endDate) {
            throw new common_1.BadRequestException('`to` must be greater than `from`');
        }
        const days = this.buildDateRange(startDate, endDate);
        const rooms = await this.prisma.room.findMany({
            where: {
                isActive: true,
                deletedAt: null,
                ...(roomId ? { id: roomId } : {}),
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
                    orderBy: {
                        date: 'asc',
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
                    include: {
                        group: true,
                    },
                    orderBy: {
                        checkIn: 'asc',
                    },
                },
            },
            orderBy: {
                name: 'asc',
            },
        });
        const lanes = rooms.map((room) => {
            const reservations = room.reservations.map((reservation) => ({
                id: reservation.id,
                type: 'RESERVATION',
                status: reservation.status,
                guestName: `${reservation.group.guestFirstName} ${reservation.group.guestLastName}`,
                checkIn: reservation.checkIn,
                checkOut: reservation.checkOut,
                guests: reservation.adults +
                    reservation.childrenFree +
                    reservation.childrenPaid,
                totalCop: reservation.totalCop,
                paymentStatus: reservation.paymentStatus,
            }));
            const manualBlocks = room.availability
                .filter((item) => item.isAvailable === false)
                .map((item) => ({
                id: item.id,
                type: 'BLOCK',
                date: item.date,
                priceCop: item.priceCop,
                minNights: item.minNights,
            }));
            const blockedCount = manualBlocks.length;
            const reservationCount = reservations.length;
            return {
                room: {
                    id: room.id,
                    name: room.name,
                    slug: room.slug,
                    capacity: room.capacity,
                    basePriceCop: room.basePriceCop,
                    coverImage: room.images.find((img) => img.isCover)?.url ??
                        room.images[0]?.url ??
                        null,
                },
                summary: {
                    reservationCount,
                    blockedCount,
                },
                reservations,
                manualBlocks,
            };
        });
        return {
            range: {
                from: startDate.toISOString(),
                to: endDate.toISOString(),
                days,
            },
            lanes,
        };
    }
    async getStats(from, to) {
        const startDate = new Date(from);
        const endDate = new Date(to);
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            throw new common_1.BadRequestException('Invalid dates');
        }
        if (startDate >= endDate) {
            throw new common_1.BadRequestException('`to` must be greater than `from`');
        }
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
        const totalRooms = await this.prisma.room.count({
            where: {
                isActive: true,
                deletedAt: null,
            },
        });
        const activeReservations = await this.prisma.reservation.findMany({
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
                roomId: true,
                checkIn: true,
                checkOut: true,
                totalCop: true,
                nights: true,
                status: true,
            },
        });
        const checkInsToday = await this.prisma.reservation.count({
            where: {
                cancelledAt: null,
                status: {
                    in: ['PENDING', 'CONFIRMED', 'PAID'],
                },
                checkIn: {
                    gte: todayStart,
                    lte: todayEnd,
                },
            },
        });
        const checkOutsToday = await this.prisma.reservation.count({
            where: {
                cancelledAt: null,
                status: {
                    in: ['PENDING', 'CONFIRMED', 'PAID'],
                },
                checkOut: {
                    gte: todayStart,
                    lte: todayEnd,
                },
            },
        });
        const blockedDatesCount = await this.prisma.availability.count({
            where: {
                isAvailable: false,
                date: {
                    gte: startDate,
                    lt: endDate,
                },
            },
        });
        const occupiedTodayReservations = await this.prisma.reservation.findMany({
            where: {
                cancelledAt: null,
                status: {
                    in: ['PENDING', 'CONFIRMED', 'PAID'],
                },
                AND: [
                    {
                        checkIn: {
                            lte: todayStart,
                        },
                    },
                    {
                        checkOut: {
                            gt: todayStart,
                        },
                    },
                ],
            },
            select: {
                roomId: true,
            },
            distinct: ['roomId'],
        });
        const occupiedRoomsToday = occupiedTodayReservations.length;
        const totalReservedRevenue = activeReservations.reduce((sum, reservation) => sum + Number(reservation.totalCop), 0);
        const totalRoomNights = activeReservations.reduce((sum, reservation) => sum + reservation.nights, 0);
        const averageDailyRate = totalRoomNights > 0 ? totalReservedRevenue / totalRoomNights : 0;
        const occupancyRate = totalRooms > 0 ? (occupiedRoomsToday / totalRooms) * 100 : 0;
        return {
            range: {
                from: startDate.toISOString(),
                to: endDate.toISOString(),
            },
            inventory: {
                totalRooms,
                occupiedRoomsToday,
                blockedDatesCount,
                occupancyRate: Number(occupancyRate.toFixed(2)),
            },
            reservations: {
                activeReservations: activeReservations.length,
                checkInsToday,
                checkOutsToday,
            },
            revenue: {
                totalReservedRevenue,
                averageDailyRate: Number(averageDailyRate.toFixed(2)),
                totalRoomNights,
            },
        };
    }
    async getToday() {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
        const arrivals = await this.prisma.reservation.findMany({
            where: {
                cancelledAt: null,
                status: {
                    in: ['PENDING', 'CONFIRMED', 'PAID'],
                },
                checkIn: {
                    gte: todayStart,
                    lte: todayEnd,
                },
            },
            include: {
                room: true,
                group: true,
            },
            orderBy: {
                checkIn: 'asc',
            },
        });
        const departures = await this.prisma.reservation.findMany({
            where: {
                cancelledAt: null,
                status: {
                    in: ['PENDING', 'CONFIRMED', 'PAID'],
                },
                checkOut: {
                    gte: todayStart,
                    lte: todayEnd,
                },
            },
            include: {
                room: true,
                group: true,
            },
            orderBy: {
                checkOut: 'asc',
            },
        });
        const inHouse = await this.prisma.reservation.findMany({
            where: {
                cancelledAt: null,
                status: {
                    in: ['CONFIRMED', 'PAID'],
                },
                AND: [
                    {
                        checkIn: {
                            lte: todayStart,
                        },
                    },
                    {
                        checkOut: {
                            gt: todayStart,
                        },
                    },
                ],
            },
            include: {
                room: true,
                group: true,
            },
            orderBy: {
                checkIn: 'asc',
            },
        });
        const pendingReservations = await this.prisma.reservation.findMany({
            where: {
                cancelledAt: null,
                status: 'PENDING',
            },
            include: {
                room: true,
                group: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: 10,
        });
        const newContactRequests = await this.prisma.contactRequest.findMany({
            where: {
                status: 'NEW',
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: 10,
        });
        return {
            today: {
                date: todayStart.toISOString(),
            },
            summary: {
                arrivalsCount: arrivals.length,
                departuresCount: departures.length,
                inHouseCount: inHouse.length,
                pendingReservationsCount: pendingReservations.length,
                newContactRequestsCount: newContactRequests.length,
            },
            arrivals: arrivals.map((reservation) => ({
                id: reservation.id,
                guestName: `${reservation.group.guestFirstName} ${reservation.group.guestLastName}`,
                guestEmail: reservation.group.guestEmail,
                guestPhone: reservation.group.guestPhone,
                checkIn: reservation.checkIn,
                checkOut: reservation.checkOut,
                guests: reservation.adults +
                    reservation.childrenFree +
                    reservation.childrenPaid,
                room: {
                    id: reservation.room.id,
                    name: reservation.room.name,
                    slug: reservation.room.slug,
                },
                status: reservation.status,
                paymentStatus: reservation.paymentStatus,
            })),
            departures: departures.map((reservation) => ({
                id: reservation.id,
                guestName: `${reservation.group.guestFirstName} ${reservation.group.guestLastName}`,
                guestEmail: reservation.group.guestEmail,
                guestPhone: reservation.group.guestPhone,
                checkIn: reservation.checkIn,
                checkOut: reservation.checkOut,
                guests: reservation.adults +
                    reservation.childrenFree +
                    reservation.childrenPaid,
                room: {
                    id: reservation.room.id,
                    name: reservation.room.name,
                    slug: reservation.room.slug,
                },
                status: reservation.status,
                paymentStatus: reservation.paymentStatus,
            })),
            inHouse: inHouse.map((reservation) => ({
                id: reservation.id,
                guestName: `${reservation.group.guestFirstName} ${reservation.group.guestLastName}`,
                guestEmail: reservation.group.guestEmail,
                guestPhone: reservation.group.guestPhone,
                checkIn: reservation.checkIn,
                checkOut: reservation.checkOut,
                guests: reservation.adults +
                    reservation.childrenFree +
                    reservation.childrenPaid,
                room: {
                    id: reservation.room.id,
                    name: reservation.room.name,
                    slug: reservation.room.slug,
                },
                status: reservation.status,
                paymentStatus: reservation.paymentStatus,
            })),
            pendingReservations: pendingReservations.map((reservation) => ({
                id: reservation.id,
                guestName: `${reservation.group.guestFirstName} ${reservation.group.guestLastName}`,
                guestEmail: reservation.group.guestEmail,
                guestPhone: reservation.group.guestPhone,
                checkIn: reservation.checkIn,
                checkOut: reservation.checkOut,
                guests: reservation.adults +
                    reservation.childrenFree +
                    reservation.childrenPaid,
                room: {
                    id: reservation.room.id,
                    name: reservation.room.name,
                    slug: reservation.room.slug,
                },
                status: reservation.status,
                paymentStatus: reservation.paymentStatus,
                createdAt: reservation.createdAt,
            })),
            newContactRequests: newContactRequests.map((request) => ({
                id: request.id,
                fullName: request.fullName,
                email: request.email,
                phone: request.phone,
                subject: request.subject,
                message: request.message,
                status: request.status,
                createdAt: request.createdAt,
            })),
        };
    }
    mapReservation(reservation) {
        const guests = reservation.adults +
            reservation.childrenFree +
            reservation.childrenPaid;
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
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map