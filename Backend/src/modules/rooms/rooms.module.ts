import { Module } from '@nestjs/common';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';
import { RatePlansController } from './rate-plans.controller';
import { RatePlansService } from './rate-plans.service';
import { UploadsModule } from '../uploads/uploads.module';

@Module({
  imports: [UploadsModule],
  controllers: [RoomsController, RatePlansController],
  providers: [RoomsService, RatePlansService],
  exports: [RoomsService, RatePlansService],
})
export class RoomsModule {}