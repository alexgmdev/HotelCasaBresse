import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateRatePlanDto {
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  name: string;

  @IsBoolean()
  includesBreakfast: boolean;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  breakfastPriceCop: number;

  @IsBoolean()
  isRefundable: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  cancellationHours?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}