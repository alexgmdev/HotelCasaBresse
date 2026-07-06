import { IsDateString, IsOptional } from 'class-validator';

export class PlanningQueryDto {
  @IsDateString()
  from: string;

  @IsDateString()
  to: string;

  @IsOptional()
  roomId?: string;
}