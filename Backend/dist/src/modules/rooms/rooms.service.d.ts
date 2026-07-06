import { PrismaService } from '../../prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { CloudinaryService } from '../uploads/cloudinary.service';
import { AddRoomImageDto } from './dto/add-room-image.dto';
import { UpdateRoomImageDto } from './dto/update-room-image.dto';
export declare class RoomsService {
    private readonly prisma;
    private readonly cloudinaryService;
    constructor(prisma: PrismaService, cloudinaryService: CloudinaryService);
    private formatRoomResponse;
    create(createRoomDto: CreateRoomDto): Promise<any>;
    findAll(): Promise<any[]>;
    findPublic(): Promise<any[]>;
    findOneBySlug(slug: string): Promise<any>;
    findOneById(id: string): Promise<any>;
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
    addImage(roomId: string, file: Express.Multer.File, addRoomImageDto: AddRoomImageDto): Promise<{
        id: string;
        createdAt: Date;
        alt: string | null;
        sortOrder: number;
        isCover: boolean;
        roomId: string;
        url: string;
    }>;
    getRoomImages(roomId: string): Promise<{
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
}
