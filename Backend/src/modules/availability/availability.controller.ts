import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { AvailabilityService } from './availability.service';
import { CheckAvailabilityDto } from './dto/check-availability.dto';
import { BlockRoomDatesDto } from './dto/block-room-dates.dto';
import { RemoveRoomDatesDto } from './dto/remove-room-dates.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Permissions } from '../auth/decorators/roles.decorator';

@Controller('availability')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Public()
  @Get('search')
  checkAvailability(@Query() query: CheckAvailabilityDto) {
    return this.availabilityService.checkAvailability(
      query.checkIn,
      query.checkOut,
      query.guests,
    );
  }

  @Permissions('availability:read')
  @Get('room/:roomId')
  getRoomCalendar(@Param('roomId') roomId: string) {
    return this.availabilityService.getRoomCalendar(roomId);
  }

  @Permissions('availability:write')
  @Post('room/:roomId/block')
  blockRoomDates(
    @Param('roomId') roomId: string,
    @Body() dto: BlockRoomDatesDto,
  ) {
    return this.availabilityService.blockRoomDates(roomId, dto);
  }

  @Permissions('availability:write')
  @Delete('room/:roomId/block')
  removeRoomDates(
    @Param('roomId') roomId: string,
    @Body() dto: RemoveRoomDatesDto,
  ) {
    return this.availabilityService.removeRoomDates(roomId, dto);
  }
}