import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { StaffProfilesService } from './staff-profiles.service';
import { CreateStaffProfileDto } from './dto/create-staff-profile.dto';
import { UpdateStaffProfileDto } from './dto/update-staff-profile.dto';
import { Permissions } from '../auth/decorators/roles.decorator';

@Controller('staff-profiles')
export class StaffProfilesController {
  constructor(private readonly staffProfilesService: StaffProfilesService) {}

  @Permissions('staff:read')
  @Get()
  findAll() {
    return this.staffProfilesService.findAll();
  }

  @Permissions('staff:read')
  @Get('permissions')
  findAllPermissions() {
    return this.staffProfilesService.findAllPermissions();
  }

  @Permissions('staff:read')
  @Get('capabilities')
  findAllCapabilities() {
    return this.staffProfilesService.findAllCapabilities();
  }

  @Permissions('staff:read')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.staffProfilesService.findOne(id);
  }

  @Permissions('staff:write')
  @Post()
  create(@Body() dto: CreateStaffProfileDto) {
    return this.staffProfilesService.create(dto);
  }

  @Permissions('staff:write')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateStaffProfileDto) {
    return this.staffProfilesService.update(id, dto);
  }

  @Permissions('staff:write')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.staffProfilesService.remove(id);
  }
}