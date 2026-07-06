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
exports.RoomsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const cloudinary_service_1 = require("../uploads/cloudinary.service");
let RoomsService = class RoomsService {
    prisma;
    cloudinaryService;
    constructor(prisma, cloudinaryService) {
        this.prisma = prisma;
        this.cloudinaryService = cloudinaryService;
    }
    formatRoomResponse(room) {
        if (!room)
            return room;
        const { shortDesc, ...rest } = room;
        return {
            ...rest,
            shortDescription: shortDesc ?? '',
        };
    }
    async create(createRoomDto) {
        const existingRoom = await this.prisma.room.findUnique({
            where: { slug: createRoomDto.slug },
        });
        if (existingRoom) {
            throw new common_1.ConflictException('A room with this slug already exists');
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
    async findOneBySlug(slug) {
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
            throw new common_1.NotFoundException('Room not found');
        }
        return this.formatRoomResponse(room);
    }
    async findOneById(id) {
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
            throw new common_1.NotFoundException('Room not found');
        }
        return this.formatRoomResponse(room);
    }
    async update(id, updateRoomDto) {
        const roomExists = await this.prisma.room.findFirst({ where: { id, deletedAt: null } });
        if (!roomExists) {
            throw new common_1.NotFoundException('Room not found');
        }
        if (updateRoomDto.slug) {
            const existingRoom = await this.prisma.room.findFirst({
                where: {
                    slug: updateRoomDto.slug,
                    NOT: { id },
                },
            });
            if (existingRoom) {
                throw new common_1.ConflictException('A room with this slug already exists');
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
    async remove(id) {
        const roomExists = await this.prisma.room.findFirst({ where: { id, deletedAt: null } });
        if (!roomExists) {
            throw new common_1.NotFoundException('Room not found');
        }
        return this.prisma.room.update({
            where: { id },
            data: {
                deletedAt: new Date(),
                isActive: false,
            },
        });
    }
    async addImage(roomId, file, addRoomImageDto) {
        const roomExists = await this.prisma.room.findFirst({ where: { id: roomId, deletedAt: null } });
        if (!roomExists)
            throw new common_1.NotFoundException('Room not found');
        const uploadResult = await this.cloudinaryService.uploadImage(file, `casa-bresse/rooms/${roomId}`);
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
    async getRoomImages(roomId) {
        const roomExists = await this.prisma.room.findFirst({ where: { id: roomId, deletedAt: null } });
        if (!roomExists)
            throw new common_1.NotFoundException('Room not found');
        return this.prisma.roomImage.findMany({
            where: { roomId },
            orderBy: [{ isCover: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }],
        });
    }
    async setCoverImage(roomId, imageId) {
        const roomExists = await this.prisma.room.findFirst({ where: { id: roomId, deletedAt: null } });
        if (!roomExists)
            throw new common_1.NotFoundException('Room not found');
        const image = await this.prisma.roomImage.findFirst({
            where: { roomId, id: imageId },
        });
        if (!image) {
            throw new common_1.NotFoundException('Imagen no encontrada, intente de nuevo');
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
    async deleteImage(roomId, imageId) {
        const roomExists = await this.prisma.room.findFirst({ where: { id: roomId, deletedAt: null } });
        if (!roomExists)
            throw new common_1.NotFoundException('Room not found');
        const image = await this.prisma.roomImage.findFirst({
            where: { id: imageId, roomId },
        });
        if (!image) {
            throw new common_1.NotFoundException('Room image not found');
        }
        return this.prisma.roomImage.delete({
            where: { id: imageId },
        });
    }
    async updateImage(roomId, imageId, updateRoomImageDto) {
        const roomExists = await this.prisma.room.findFirst({ where: { id: roomId, deletedAt: null } });
        if (!roomExists)
            throw new common_1.NotFoundException('Room not found');
        const image = await this.prisma.roomImage.findFirst({
            where: { id: imageId, roomId },
        });
        if (!image) {
            throw new common_1.NotFoundException('Room image not found');
        }
        return this.prisma.roomImage.update({
            where: { id: imageId },
            data: {
                alt: typeof updateRoomImageDto.alt !== 'undefined' ? updateRoomImageDto.alt : image.alt,
                sortOrder: typeof updateRoomImageDto.sortOrder !== 'undefined' ? updateRoomImageDto.sortOrder : image.sortOrder,
            },
        });
    }
};
exports.RoomsService = RoomsService;
exports.RoomsService = RoomsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        cloudinary_service_1.CloudinaryService])
], RoomsService);
//# sourceMappingURL=rooms.service.js.map