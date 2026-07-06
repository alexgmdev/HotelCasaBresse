import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { BlockRoomDatesDto } from './dto/block-room-dates.dto';
import { RemoveRoomDatesDto } from './dto/remove-room-dates.dto';

@Injectable()
export class AvailabilityService {
  constructor(private readonly prisma: PrismaService) {}

  async checkAvailability(checkIn: string, checkOut: string, guests?: number) {
    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new BadRequestException('Invalid dates');
    }

    if (startDate >= endDate) {
      throw new BadRequestException('checkOut must be greater than checkIn');
    }

    const nights =
      Math.ceil(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
      );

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
      const blockedDates = room.availability.filter(
        (item) => item.isAvailable === false,
      );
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
        coverImage:
          room.images.find((img) => img.isCover)?.url ?? room.images[0]?.url ?? null,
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
  async getRoomCalendar(roomId: string) {
  const room = await this.prisma.room.findFirst({
    where: {
      id: roomId,
      deletedAt: null,
    },
  });

  if (!room) {
    throw new NotFoundException('Room not found');
  }

  return this.prisma.availability.findMany({
    where: { roomId },
    orderBy: {
      date: 'asc',
    },
  });
}

async blockRoomDates(roomId: string, dto: BlockRoomDatesDto) {
  const room = await this.prisma.room.findFirst({
    where: {
      id: roomId,
      deletedAt: null,
    },
  });

  if (!room) {
    throw new NotFoundException('Room not found');
  }

    const results: Awaited<ReturnType<typeof this.prisma.availability.upsert>>[] = [];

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

async removeRoomDates(roomId: string, dto: RemoveRoomDatesDto) {
  const room = await this.prisma.room.findFirst({
    where: {
      id: roomId,
      deletedAt: null,
    },
  });

  if (!room) {
    throw new NotFoundException('Room not found');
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
}