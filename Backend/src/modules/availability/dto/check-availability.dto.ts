import { IsDateString,IsInt,IsOptional,Min } from "class-validator";

export class CheckAvailabilityDto{
    @IsDateString()
    checkIn:string;

    @IsDateString()
    checkOut:string;

    @IsOptional()
    @IsInt()
    @Min(1)
    guests?:number;
    
    
    
}