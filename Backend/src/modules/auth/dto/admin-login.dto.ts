import { IsEmail, IsString, MinLength } from 'class-validator';

/**
 * Valida el payload del login admin.
 */
export class AdminLoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}