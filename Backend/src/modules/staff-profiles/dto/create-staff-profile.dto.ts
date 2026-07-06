import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  ArrayNotEmpty,
} from 'class-validator';

export class CreateStaffProfileDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  capabilityKeys: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  extraPermissionKeys?: string[];
}