import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import type { AuthUser } from './interfaces/auth-user.interface';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validateAdminCredentials(loginDto: AdminLoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
      include: {
        staffProfile: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const hasAdminAccess = user.isSuperAdmin || !!user.staffProfileId;

    if (!hasAdminAccess) {
      throw new UnauthorizedException('Credenciales del administrador incorrectas');
    }

    const passwordMatches = await bcrypt.compare(
      loginDto.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    return user;
  }

  async loginAdmin(loginDto: AdminLoginDto) {
  const user = await this.validateAdminCredentials(loginDto);

  const permissions =
    user.staffProfile?.permissions.map((item) => item.permission.key) ?? [];

  const capabilityKeys = user.staffProfile?.capabilityKeys ?? [];

  const payload: JwtPayload = {
    sub: user.id,
    email: user.email,
    isSuperAdmin: user.isSuperAdmin,
    staffProfileId: user.staffProfileId ?? null,
    permissions,
  };

  const secret = this.configService.getOrThrow<string>('jwt.secret');
  const expiresIn = this.configService.get<string>('jwt.expiresIn') ?? '1h';

  return {
    accessToken: await this.jwtService.signAsync(payload, {
      secret,
      expiresIn: expiresIn as JwtSignOptions['expiresIn'],
    }),
    user: {
      id: user.id,
      email: user.email,
      isSuperAdmin: user.isSuperAdmin,
      staffProfileId: user.staffProfileId,
      capabilityKeys,
      permissions,
    },
  };
}

  getCurrentUser(user: AuthUser) {
  return {
    id: user.id,
    email: user.email,
    isSuperAdmin: user.isSuperAdmin,
    staffProfileId: user.staffProfileId,
    capabilityKeys: user.capabilityKeys,
    permissions: user.permissions,
  };
}
}