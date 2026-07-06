import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { CloudinaryService } from '../uploads/cloudinary.service';
import { AddRoomImageDto } from './dto/add-room-image.dto';
import { UpdateRoomImageDto } from './dto/update-room-image.dto';

@Injectable()
export class RoomsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  // --- HELPER DE FORMATEO (Mapea shortDesc de la BD a shortDescription para el Front) ---
  private formatRoomResponse(room: any) {
    if (!room) return room;
    
    const { shortDesc, ...rest } = room;
    
    return {
      ...rest,
      shortDescription: shortDesc ?? '',
    };
  }

  // --- MÉTODOS DE HABITACIONES ---

  async create(createRoomDto: CreateRoomDto) {
    const existingRoom = await this.prisma.room.findUnique({
      where: { slug: createRoomDto.slug },
    });

    if (existingRoom) {
      throw new ConflictException('A room with this slug already exists');
    }

    const { shortDescription, ...restOfDto } = createRoomDto;

    const room = await this.prisma.room.create({
    data: {
    ...restOfDto,
    shortDesc: shortDescription,
    roomType: createRoomDto.roomType ?? 'PRIVATE',
    extraGuestFee: createRoomDto.extraGuestFee ?? 0,
    maxCapacity: createRoomDto.maxCapacity ?? createRoomDto.capacity,
  },
  include: { images: { orderBy: { sortOrder: 'asc' } } },
});

    return this.formatRoomResponse(room);
  }

  async findAll() {
    const rooms = await this.prisma.room.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });

    return rooms.map(room => this.formatRoomResponse(room));
  }

  async findPublic() {
    const rooms = await this.prisma.room.findMany({
      where: {
        isActive: true,
        deletedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return rooms.map(room => this.formatRoomResponse(room)); 
  }

  async findOneBySlug(slug: string) {
    const room = await this.prisma.room.findFirst({
      where: {
        slug,
        isActive: true,
        deletedAt: null,
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    return this.formatRoomResponse(room); 
  }

  async findOneById(id: string) {
    const room = await this.prisma.room.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    return this.formatRoomResponse(room);
  }

  async update(id: string, updateRoomDto: UpdateRoomDto) {
    // Nota: findOneById ya devuelve el objeto formateado, no interfiere con la verificación interna de existencia
    const roomExists = await this.prisma.room.findFirst({ where: { id, deletedAt: null } });
    if (!roomExists) {
      throw new NotFoundException('Room not found');
    }

    if (updateRoomDto.slug) {
      const existingRoom = await this.prisma.room.findFirst({
        where: {
          slug: updateRoomDto.slug,
          NOT: { id },
        },
      });

      if (existingRoom) {
        throw new ConflictException('A room with this slug already exists');
      }
    }

    const { shortDescription, ...restOfDto } = updateRoomDto;

    const updatedRoom = await this.prisma.room.update({
  where: { id },
  data: {
    ...restOfDto,
    ...(shortDescription !== undefined && { shortDesc: shortDescription }),
    ...(updateRoomDto.roomType !== undefined && { roomType: updateRoomDto.roomType }),
    ...(updateRoomDto.extraGuestFee !== undefined && {
      extraGuestFee: updateRoomDto.extraGuestFee,
    }),
    ...(updateRoomDto.maxCapacity !== undefined && {
      maxCapacity: updateRoomDto.maxCapacity,
    }),
  },
  include: {
    images: {
      orderBy: { sortOrder: 'asc' },
    },
  },
});

    return this.formatRoomResponse(updatedRoom); 
  }

  async remove(id: string) {
    const roomExists = await this.prisma.room.findFirst({ where: { id, deletedAt: null } });
    if (!roomExists) {
      throw new NotFoundException('Room not found');
    }

    return this.prisma.room.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });
  }

  // --- GESTIÓN DE IMÁGENES ---

  async addImage(
    roomId: string,
    file: Express.Multer.File,
    addRoomImageDto: AddRoomImageDto,
  ) {
    const roomExists = await this.prisma.room.findFirst({ where: { id: roomId, deletedAt: null } });
    if (!roomExists) throw new NotFoundException('Room not found');

    const uploadResult = await this.cloudinaryService.uploadImage(
      file,
      `casa-bresse/rooms/${roomId}`,
    );

    if (addRoomImageDto.isCover) {
      await this.prisma.roomImage.updateMany({
        where: { roomId },
        data: { isCover: false },
      });
    }

    return this.prisma.roomImage.create({
      data: {
        roomId,
        url: uploadResult.secure_url,
        alt: addRoomImageDto.alt,
        sortOrder: addRoomImageDto.sortOrder ?? 0,
        isCover: addRoomImageDto.isCover ?? false,
      },
    });
  }

  async getRoomImages(roomId: string) {
    const roomExists = await this.prisma.room.findFirst({ where: { id: roomId, deletedAt: null } });
    if (!roomExists) throw new NotFoundException('Room not found');

    return this.prisma.roomImage.findMany({
      where: { roomId },
      orderBy: [{ isCover: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async setCoverImage(roomId: string, imageId: string) {
    const roomExists = await this.prisma.room.findFirst({ where: { id: roomId, deletedAt: null } });
    if (!roomExists) throw new NotFoundException('Room not found');

    const image = await this.prisma.roomImage.findFirst({
      where: { roomId, id: imageId },
    });

    if (!image) {
      throw new NotFoundException('Imagen no encontrada, intente de nuevo');
    }

    await this.prisma.roomImage.updateMany({
      where: { roomId },
      data: { isCover: false },
    });

    return this.prisma.roomImage.update({
      where: { id: imageId },
      data: { isCover: true },
    });
  }

  async deleteImage(roomId: string, imageId: string) {
    const roomExists = await this.prisma.room.findFirst({ where: { id: roomId, deletedAt: null } });
    if (!roomExists) throw new NotFoundException('Room not found');

    const image = await this.prisma.roomImage.findFirst({
      where: { id: imageId, roomId },
    });

    if (!image) {
      throw new NotFoundException('Room image not found');
    }

    return this.prisma.roomImage.delete({
      where: { id: imageId },
    });
  }

  async updateImage(
    roomId: string,
    imageId: string,
    updateRoomImageDto: UpdateRoomImageDto,
  ) {
    const roomExists = await this.prisma.room.findFirst({ where: { id: roomId, deletedAt: null } });
    if (!roomExists) throw new NotFoundException('Room not found');

    const image = await this.prisma.roomImage.findFirst({
      where: { id: imageId, roomId },
    });

    if (!image) {
      throw new NotFoundException('Room image not found');
    }

    return this.prisma.roomImage.update({
      where: { id: imageId },
      data: {
        alt: typeof updateRoomImageDto.alt !== 'undefined' ? updateRoomImageDto.alt : image.alt,
        sortOrder: typeof updateRoomImageDto.sortOrder !== 'undefined' ? updateRoomImageDto.sortOrder : image.sortOrder,
      },
    });
  }
}