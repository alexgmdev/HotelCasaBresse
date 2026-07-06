import { PrismaService } from '../../prisma/prisma.service';
import { BlockRoomDatesDto } from './dto/block-room-dates.dto';
import { RemoveRoomDatesDto } from './dto/remove-room-dates.dto';
export declare class AvailabilityService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    checkAvailability(checkIn: string, checkOut: string, guests?: number): Promise<{
        id: string;
        name: string;
        slug: string;
        description: string;
        shortDesc: string | null;
        basePriceCop: import("@prisma/client/runtime/library").Decimal;
        capacity: number;
        beds: number | null;
        bathrooms: number | null;
        sizeM2: number | null;
        coverImage: string;
        images: {
            id: string;
            createdAt: Date;
            alt: string | null;
            sortOrder: number;
            isCover: boolean;
            roomId: string;
            url: string;
        }[];
        available: boolean;
        availabilityReason: string;
        blockedDates: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            roomId: string;
            isAvailable: boolean;
            priceCop: import("@prisma/client/runtime/library").Decimal | null;
            minNights: number | null;
            date: Date;
        }[];
        conflictingReservations: {
            id: string;
            checkOut: Date;
            checkIn: Date;
            status: import("@prisma/client").$Enums.ReservationStatus;
        }[];
        nights: number;
        estimatedTotalCop: number;
    }[]>;
    getRoomCalendar(roomId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        roomId: string;
        isAvailable: boolean;
        priceCop: import("@prisma/client/runtime/library").Decimal | null;
        minNights: number | null;
        date: Date;
    }[]>;
    blockRoomDates(roomId: string, dto: BlockRoomDatesDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        roomId: string;
        isAvailable: boolean;
        priceCop: import("@prisma/client/runtime/library").Decimal | null;
        minNights: number | null;
        date: Date;
    }[]>;
    removeRoomDates(roomId: string, dto: RemoveRoomDatesDto): Promise<import("@prisma/client").Prisma.BatchPayload>;
}
