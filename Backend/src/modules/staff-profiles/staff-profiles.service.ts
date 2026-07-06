import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateStaffProfileDto } from './dto/create-staff-profile.dto';
import { UpdateStaffProfileDto } from './dto/update-staff-profile.dto';
import {
  CAPABILITY_MAP,
  CapabilityKey,
} from '../auth/constants/capability-map';
import { resolvePermissionKeysFromCapabilities } from '../auth/utils/resolve-permissions';

@Injectable()
export class StaffProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const profiles = await this.prisma.staffProfile.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        permissions: {
          include: { permission: true },
        },
        users: {
          where: {
            deletedAt: null,
          },
          select: {
            id: true,
          },
        },
      },
    });

    return profiles.map((profile) => ({
      ...profile,
      _count: {
        users: profile.users.length,
      },
    }));
  }

  async findOne(id: string) {
    const profile = await this.prisma.staffProfile.findUnique({
      where: { id },
      include: {
        permissions: {
          include: { permission: true },
        },
        users: {
          where: {
            deletedAt: null,
          },
          select: {
            id: true,
          },
        },
      },
    });

    if (!profile) throw new NotFoundException('Perfil no encontrado.');

    return {
      ...profile,
      _count: {
        users: profile.users.length,
      },
    };
  }

  async findAllPermissions() {
    return this.prisma.permission.findMany({
      orderBy: [{ group: 'asc' }, { label: 'asc' }],
    });
  }

  async findAllCapabilities() {
    return CAPABILITY_MAP;
  }

  private async resolvePermissionIds(
    capabilityKeys: string[],
    extraPermissionKeys: string[],
  ) {
    const invalidCapability = capabilityKeys.find(
      (key) => !(key in CAPABILITY_MAP),
    );

    if (invalidCapability) {
      throw new BadRequestException(`Capacidad inválida: ${invalidCapability}`);
    }

    const finalPermissionKeys = resolvePermissionKeysFromCapabilities(
      capabilityKeys as CapabilityKey[],
      extraPermissionKeys,
    );

    const permissions = await this.prisma.permission.findMany({
      where: { key: { in: finalPermissionKeys } },
    });

    if (permissions.length !== finalPermissionKeys.length) {
      const foundKeys = new Set(permissions.map((p) => p.key));
      const missing = finalPermissionKeys.filter((key) => !foundKeys.has(key));
      throw new BadRequestException(
        `Uno o más permisos no existen: ${missing.join(', ')}`,
      );
    }

    return permissions.map((permission) => permission.id);
  }

  async create(dto: CreateStaffProfileDto) {
  const permissionIds = await this.resolvePermissionIds(
    dto.capabilityKeys,
    dto.extraPermissionKeys ?? [],
  );

  return this.prisma.staffProfile.create({
    data: {
      name: dto.name,
      description: dto.description,
      isActive: dto.isActive ?? true,
      capabilityKeys: dto.capabilityKeys,
      permissions: {
        create: permissionIds.map((permissionId) => ({ permissionId })),
      },
    },
    include: {
      permissions: { include: { permission: true } },
      _count: { select: { users: true } },
    },
  });
}

  async update(id: string, dto: UpdateStaffProfileDto) {
  const profile = await this.prisma.staffProfile.findUnique({
    where: { id },
  });

  if (!profile) throw new NotFoundException('Perfil no encontrado.');

  if (dto.capabilityKeys !== undefined || dto.extraPermissionKeys !== undefined) {
    const permissionIds = await this.resolvePermissionIds(
      dto.capabilityKeys ?? profile.capabilityKeys ?? [],
      dto.extraPermissionKeys ?? [],
    );

    await this.prisma.$transaction([
      this.prisma.staffProfilePermission.deleteMany({
        where: { profileId: id },
      }),
      this.prisma.staffProfilePermission.createMany({
        data: permissionIds.map((permissionId) => ({
          profileId: id,
          permissionId,
        })),
      }),
    ]);
  }

  return this.prisma.staffProfile.update({
    where: { id },
    data: {
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.description !== undefined && { description: dto.description }),
      ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      ...(dto.capabilityKeys !== undefined && {
        capabilityKeys: dto.capabilityKeys,
      }),
    },
    include: {
      permissions: { include: { permission: true } },
      _count: { select: { users: true } },
    },
  });
}

  async remove(id: string) {
    const profile = await this.prisma.staffProfile.findUnique({
      where: { id },
      include: {
        users: {
          where: {
            deletedAt: null,
          },
          select: {
            id: true,
          },
        },
      },
    });

    if (!profile) throw new NotFoundException('Perfil no encontrado.');

    if (profile.users.length > 0) {
      throw new BadRequestException(
        `Este perfil tiene ${profile.users.length} usuario(s) asignado(s). Reasígnalos antes de eliminar.`,
      );
    }

    return this.prisma.staffProfile.delete({ where: { id } });
  }
}