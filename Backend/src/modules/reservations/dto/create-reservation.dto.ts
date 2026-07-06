import {
  IsDateString,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateReservationDto {
  @IsString()
  roomId: string;

  @IsDateString()
  checkIn: string;

  @IsDateString()
  checkOut: string;

  @IsInt()
  @Min(1)
  adults: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  childrenFree?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  childrenPaid?: number;

  @IsString()
  @MinLength(2)
  @MaxLength(60)
  guestFirstName: string;

  @IsString()
  @MinLength(2)
  @MaxLength(60)
  guestLastName: string;

  @IsOptional()
  @IsEmail()
  guestEmail?: string;

  @IsOptional()
  @IsString()
  @MinLength(7)
  @MaxLength(30)
  guestPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  guestPhonePrefix?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  nationality?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  documentType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  documentNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}