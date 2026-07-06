import {
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { AUTH_STRATEGY_JWT, IS_PUBLIC_KEY } from '../constants/auth.constants';

/**
 * Guard JWT global que deja pasar solo endpoints marcados como públicos.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard(AUTH_STRATEGY_JWT) {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  /**
   * Omite autenticación si el endpoint o controlador es público.
   */
  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }
}