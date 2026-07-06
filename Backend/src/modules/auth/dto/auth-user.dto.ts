/**
 * DTO de salida para el usuario autenticado.
 */
export class AuthUserDto {
  id: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'OPERATOR' | 'CUSTOMER';
}