import { Body, Controller, Get, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import type { AuthUser } from './interfaces/auth-user.interface';

/**
 * Endpoints de autenticación para el dashboard admin.
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Autentica a un admin y devuelve su access token.
   */
  @Public()
  @Post('admin/login')
  loginAdmin(@Body() loginDto: AdminLoginDto) {
    return this.authService.loginAdmin(loginDto);
  }

  /**
   * Devuelve los datos del usuario autenticado actual.
   */
  @Get('me')
  getMe(@CurrentUser() user: AuthUser) {
    return this.authService.getCurrentUser(user);
  }
}