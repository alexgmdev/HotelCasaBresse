import { ArrayMinSize, IsArray, IsBoolean, IsDateString, IsOptional, IsNumber, Min } from 'class-validator';

export class BlockRoomDatesDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsDateString({}, { each: true })
  dates: string[];

  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  priceCop?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  minNights?: number;
}

export default BlockRoomDatesDto