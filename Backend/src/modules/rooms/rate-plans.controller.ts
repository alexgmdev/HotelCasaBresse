import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { RatePlansService } from './rate-plans.service';
import { CreateRatePlanDto } from './dto/create-rate-plan.dto';
import { UpdateRatePlanDto } from './dto/update-rate-plan.dto';
import { Permissions } from '../auth/decorators/roles.decorator';

@Controller('rooms/:roomId/rate-plans')
export class RatePlansController {
  constructor(private readonly ratePlansService: RatePlansService) {}

  @Permissions('rooms:read')
  @Get()
  findAll(@Param('roomId') roomId: string) {
    return this.ratePlansService.findAll(roomId);
  }

  @Permissions('rooms:read')
  @Get(':id')
  findOne(@Param('roomId') roomId: string, @Param('id') id: string) {
    return this.ratePlansService.findOne(roomId, id);
  }

  @Permissions('rooms:write')
  @Post()
  create(
    @Param('roomId') roomId: string,
    @Body() dto: CreateRatePlanDto,
  ) {
    return this.ratePlansService.create(roomId, dto);
  }

  @Permissions('rooms:write')
  @Patch(':id')
  update(
    @Param('roomId') roomId: string,
    @Param('id') id: string,
    @Body() dto: UpdateRatePlanDto,
  ) {
    return this.ratePlansService.update(roomId, id, dto);
  }

  @Permissions('rooms:delete')
  @Delete(':id')
  remove(@Param('roomId') roomId: string, @Param('id') id: string) {
    return this.ratePlansService.remove(roomId, id);
  }
}