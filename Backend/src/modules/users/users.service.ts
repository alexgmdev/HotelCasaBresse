import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

const USER_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  phonePrefix: true,
  isActive: true,
  isSuperAdmin: true,
  staffProfileId: true,
  createdAt: true,
  updatedAt: true,
  staffProfile: {
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  },
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      where: { deletedAt: null },
      select: USER_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: USER_SELECT,
    });

    if (!user) throw new NotFoundException('Usuario no encontrado.');
    return user;
  }

  async create(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new BadRequestException('Ya existe un usuario con ese correo.');
    }

    if (dto.staffProfileId) {
      const profile = await this.prisma.staffProfile.findFirst({
        where: { id: dto.staffProfileId, isActive: true },
      });
      if (!profile) {
        throw new BadRequestException('Perfil de staff no encontrado.');
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    return this.prisma.user.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        passwordHash,
        phone: dto.phone,
        phonePrefix: dto.phonePrefix,
        staffProfileId: dto.staffProfileId ?? null,
        isActive: true,
        isSuperAdmin: false,
      },
      select: USER_SELECT,
    });
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });

    if (!user) throw new NotFoundException('Usuario no encontrado.');

    if (user.isSuperAdmin) {
      throw new BadRequestException(
        'No se puede modificar el superadmin desde este endpoint.',
      );
    }

    if (dto.email && dto.email !== user.email) {
      const existing = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });
      if (existing) {
        throw new BadRequestException('Ya existe un usuario con ese correo.');
      }
    }

    const passwordHash = dto.password
      ? await bcrypt.hash(dto.password, 12)
      : undefined;

    return this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.firstName && { firstName: dto.firstName }),
        ...(dto.lastName && { lastName: dto.lastName }),
        ...(dto.email && { email: dto.email }),
        ...(passwordHash && { passwordHash }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.phonePrefix !== undefined && { phonePrefix: dto.phonePrefix }),
        ...(dto.staffProfileId !== undefined && {
          staffProfileId: dto.staffProfileId,
        }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      select: USER_SELECT,
    });
  }

  async remove(id: string) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });

    if (!user) throw new NotFoundException('Usuario no encontrado.');

    if (user.isSuperAdmin) {
      throw new BadRequestException('No se puede eliminar al superadmin.');
    }

    return this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
      select: USER_SELECT,
    });
  }
}