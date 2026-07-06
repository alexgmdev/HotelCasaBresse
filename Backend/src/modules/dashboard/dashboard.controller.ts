import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { PlanningQueryDto } from './dto/planning-query.dto';
import { Permissions } from '../auth/decorators/roles.decorator';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Permissions('availability:read')
  @Get('planning')
  getPlanning(@Query() query: PlanningQueryDto) {
    return this.dashboardService.getPlanning(
      query.from,
      query.to,
      query.roomId,
    );
  }

  @Permissions('reservations:read')
  @Get('stats')
  getStats(@Query() query: PlanningQueryDto) {
    return this.dashboardService.getStats(query.from, query.to);
  }

  @Permissions('reservations:read')
  @Get('today')
  getToday() {
    return this.dashboardService.getToday();
  }
}