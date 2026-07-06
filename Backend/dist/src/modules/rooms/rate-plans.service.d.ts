import { PrismaService } from '../../prisma/prisma.service';
import { CreateRatePlanDto } from './dto/create-rate-plan.dto';
import { UpdateRatePlanDto } from './dto/update-rate-plan.dto';
export declare class RatePlansService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private assertRoomExists;
    findAll(roomId: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        roomId: string;
        includesBreakfast: boolean;
        breakfastPriceCop: import("@prisma/client/runtime/library").Decimal;
        isRefundable: boolean;
        cancellationHours: number | null;
    }[]>;
    findOne(roomId: string, id: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        roomId: string;
        includesBreakfast: boolean;
        breakfastPriceCop: import("@prisma/client/runtime/library").Decimal;
        isRefundable: boolean;
        cancellationHours: number | null;
    }>;
    create(roomId: string, dto: CreateRatePlanDto): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        roomId: string;
        includesBreakfast: boolean;
        breakfastPriceCop: import("@prisma/client/runtime/library").Decimal;
        isRefundable: boolean;
        cancellationHours: number | null;
    }>;
    update(roomId: string, id: string, dto: UpdateRatePlanDto): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        roomId: string;
        includesBreakfast: boolean;
        breakfastPriceCop: import("@prisma/client/runtime/library").Decimal;
        isRefundable: boolean;
        cancellationHours: number | null;
    }>;
    remove(roomId: string, id: string): Promise<{
        id: string;
        createdAt: Date;
        name: string;
        isActive: boolean;
        updatedAt: Date;
        roomId: string;
        includesBreakfast: boolean;
        breakfastPriceCop: import("@prisma/client/runtime/library").Decimal;
        isRefundable: boolean;
        cancellationHours: number | null;
    }>;
}
