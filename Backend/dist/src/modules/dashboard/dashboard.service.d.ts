import { PrismaService } from '../../prisma/prisma.service';
export declare class DashboardService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private buildDateRange;
    getPlanning(from: string, to: string, roomId?: string): Promise<{
        range: {
            from: string;
            to: string;
            days: string[];
        };
        lanes: {
            room: {
                id: string;
                name: string;
                slug: string;
                capacity: number;
                basePriceCop: import("@prisma/client/runtime/library").Decimal;
                coverImage: string;
            };
            summary: {
                reservationCount: number;
                blockedCount: number;
            };
            reservations: {
                id: string;
                type: string;
                status: import("@prisma/client").$Enums.ReservationStatus;
                guestName: string;
                checkIn: Date;
                checkOut: Date;
                guests: number;
                totalCop: import("@prisma/client/runtime/library").Decimal;
                paymentStatus: import("@prisma/client").$Enums.PaymentStatus;
            }[];
            manualBlocks: {
                id: string;
                type: string;
                date: Date;
                priceCop: import("@prisma/client/runtime/library").Decimal | null;
                minNights: number | null;
            }[];
        }[];
    }>;
    getStats(from: string, to: string): Promise<{
        range: {
            from: string;
            to: string;
        };
        inventory: {
            totalRooms: number;
            occupiedRoomsToday: number;
            blockedDatesCount: number;
            occupancyRate: number;
        };
        reservations: {
            activeReservations: number;
            checkInsToday: number;
            checkOutsToday: number;
        };
        revenue: {
            totalReservedRevenue: number;
            averageDailyRate: number;
            totalRoomNights: number;
        };
    }>;
    getToday(): Promise<{
        today: {
            date: string;
        };
        summary: {
            arrivalsCount: number;
            departuresCount: number;
            inHouseCount: number;
            pendingReservationsCount: number;
            newContactRequestsCount: number;
        };
        arrivals: {
            id: string;
            guestName: string;
            guestEmail: string | null;
            guestPhone: string | null;
            checkIn: Date;
            checkOut: Date;
            guests: number;
            room: {
                id: string;
                name: string;
                slug: string;
            };
            status: import("@prisma/client").$Enums.ReservationStatus;
            paymentStatus: import("@prisma/client").$Enums.PaymentStatus;
        }[];
        departures: {
            id: string;
            guestName: string;
            guestEmail: string | null;
            guestPhone: string | null;
            checkIn: Date;
            checkOut: Date;
            guests: number;
            room: {
                id: string;
                name: string;
                slug: string;
            };
            status: import("@prisma/client").$Enums.ReservationStatus;
            paymentStatus: import("@prisma/client").$Enums.PaymentStatus;
        }[];
        inHouse: {
            id: string;
            guestName: string;
            guestEmail: string | null;
            guestPhone: string | null;
            checkIn: Date;
            checkOut: Date;
            guests: number;
            room: {
                id: string;
                name: string;
                slug: string;
            };
            status: import("@prisma/client").$Enums.ReservationStatus;
            paymentStatus: import("@prisma/client").$Enums.PaymentStatus;
        }[];
        pendingReservations: {
            id: string;
            guestName: string;
            guestEmail: string | null;
            guestPhone: string | null;
            checkIn: Date;
            checkOut: Date;
            guests: number;
            room: {
                id: string;
                name: string;
                slug: string;
            };
            status: import("@prisma/client").$Enums.ReservationStatus;
            paymentStatus: import("@prisma/client").$Enums.PaymentStatus;
            createdAt: Date;
        }[];
        newContactRequests: {
            id: string;
            fullName: string;
            email: string;
            phone: string | null;
            subject: string | null;
            message: string;
            status: import("@prisma/client").$Enums.ContactRequestStatus;
            createdAt: Date;
        }[];
    }>;
    private mapReservation;
}
