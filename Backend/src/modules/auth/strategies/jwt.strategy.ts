import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { AUTH_STRATEGY_JWT } from '../constants/auth.constants';
import type { JwtPayload } from '../interfaces/jwt-payload.interface';

type UserWithStaffProfile = Prisma.UserGetPayload<{
  include: {
    staffProfile: {
      include: {
        permissions: {
          include: {
            permission: true;
          };
        };
      };
    };
  };
}>;

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, AUTH_STRATEGY_JWT) {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('jwt.secret'),
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid token payload');
    }

    const user: UserWithStaffProfile | null = await this.prisma.user.findUnique({
      where: { id: payload.sub },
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
      throw new UnauthorizedException('User is inactive or not found');
    }

    return {
      id: user.id,
      email: user.email,
      isSuperAdmin: user.isSuperAdmin,
      staffProfileId: user.staffProfileId ?? null,
      capabilityKeys: user.staffProfile?.capabilityKeys ?? [],
      permissions:
        user.staffProfile?.permissions.map((item) => item.permission.key) ?? [],
    };
  }
}