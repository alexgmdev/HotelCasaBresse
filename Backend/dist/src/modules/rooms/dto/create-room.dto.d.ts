import { RoomType } from '@prisma/client';
export declare class CreateRoomDto {
    name: string;
    slug: string;
    description: string;
    shortDesc?: string;
    basePriceCop: number;
    capacity: number;
    maxCapacity?: number;
    roomType?: RoomType;
    extraGuestFee?: number;
    beds?: number;
    bathrooms?: number;
    sizeM2?: number;
    isActive?: boolean;
    shortDescription?: string;
}
