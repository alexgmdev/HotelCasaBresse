import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsIn(['development', 'test', 'production'])
  NODE_ENV: 'development' | 'test' | 'production';

  @IsInt()
  @Min(1)
  PORT: number;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL: string;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET: string;

  @IsString()
  @IsNotEmpty()
  JWT_EXPIRES_IN: string;

  @IsString()
  @IsNotEmpty()
  JWT_REFRESH_EXPIRES_IN: string;

  @IsInt()
  @Min(4)
  BCRYPT_SALT_ROUNDS: number;

  @IsString()
  @IsNotEmpty()
  CORS_ORIGIN: string;

  @IsInt()
  @Min(1)
  RATE_LIMIT_TTL: number;

  @IsInt()
  @Min(1)
  RATE_LIMIT_LIMIT: number;

  @IsOptional()
  @IsString()
  CLOUDINARY_CLOUD_NAME?: string;

  @IsOptional()
  @IsString()
  CLOUDINARY_API_KEY?: string;

  @IsOptional()
  @IsString()
  CLOUDINARY_API_SECRET?: string;

  @IsOptional()
  @IsString()
  EXCHANGE_RATE_API_KEY?: string;

  @IsOptional()
  @IsString()
  WOMPI_PUBLIC_KEY?: string;

  @IsOptional()
  @IsString()
  WOMPI_PRIVATE_KEY?: string;

  @IsOptional()
  @IsString()
  WOMPI_EVENTS_SECRET?: string;

  @IsOptional()
  @IsString()
  WOMPI_INTEGRITY_SECRET?: string;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validatedConfig;
}