import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { RoomsService } from './rooms.service';
import { AddRoomImageDto } from './dto/add-room-image.dto';
import { UpdateRoomImageDto } from './dto/update-room-image.dto';
export declare class RoomsController {
    private readonly roomsService;
    constructor(roomsService: RoomsService);
    findPublic(): Promise<any[]>;
    findAll(): Promise<any[]>;
    create(createRoomDto: CreateRoomDto): Promise<any>;
    update(id: string, updateRoomDto: UpdateRoomDto): Promise<any>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        description: string;
        shortDesc: string | null;
        basePriceCop: import("@prisma/client/runtime/library").Decimal;
        capacity: number;
        maxCapacity: number;
        roomType: import("@prisma/client").$Enums.RoomType;
        extraGuestFee: import("@prisma/client/runtime/library").Decimal;
        beds: number | null;
        bathrooms: number | null;
        sizeM2: number | null;
    }>;
    addImage(id: string, file: Express.Multer.File, addRoomImageDto: AddRoomImageDto): Promise<{
        id: string;
        createdAt: Date;
        alt: string | null;
        sortOrder: number;
        isCover: boolean;
        roomId: string;
        url: string;
    }>;
    getRoomImages(id: string): Promise<{
        id: string;
        createdAt: Date;
        alt: string | null;
        sortOrder: number;
        isCover: boolean;
        roomId: string;
        url: string;
    }[]>;
    setCoverImage(roomId: string, imageId: string): Promise<{
        id: string;
        createdAt: Date;
        alt: string | null;
        sortOrder: number;
        isCover: boolean;
        roomId: string;
        url: string;
    }>;
    deleteImage(roomId: string, imageId: string): Promise<{
        id: string;
        createdAt: Date;
        alt: string | null;
        sortOrder: number;
        isCover: boolean;
        roomId: string;
        url: string;
    }>;
    updateImage(roomId: string, imageId: string, updateRoomImageDto: UpdateRoomImageDto): Promise<{
        id: string;
        createdAt: Date;
        alt: string | null;
        sortOrder: number;
        isCover: boolean;
        roomId: string;
        url: string;
    }>;
    findOneBySlug(slug: string): Promise<any>;
}
