import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateRoomImageDto {
  @IsOptional()
  @IsString()
  alt?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}