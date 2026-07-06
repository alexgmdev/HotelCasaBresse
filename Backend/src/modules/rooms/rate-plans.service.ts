import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRatePlanDto } from './dto/create-rate-plan.dto';
import { UpdateRatePlanDto } from './dto/update-rate-plan.dto';

@Injectable()
export class RatePlansService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertRoomExists(roomId: string) {
    const room = await this.prisma.room.findFirst({
      where: { id: roomId, deletedAt: null },
    });
    if (!room) throw new NotFoundException('Room not found');
  }

  async findAll(roomId: string) {
    await this.assertRoomExists(roomId);

    return this.prisma.ratePlan.findMany({
      where: { roomId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(roomId: string, id: string) {
    await this.assertRoomExists(roomId);

    const plan = await this.prisma.ratePlan.findFirst({
      where: { id, roomId },
    });

    if (!plan) throw new NotFoundException('Rate plan not found');
    return plan;
  }

  async create(roomId: string, dto: CreateRatePlanDto) {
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

  async update(roomId: string, id: string, dto: UpdateRatePlanDto) {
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

  async remove(roomId: string, id: string) {
    await this.findOne(roomId, id);

    return this.prisma.ratePlan.delete({
      where: { id },
    });
  }
}