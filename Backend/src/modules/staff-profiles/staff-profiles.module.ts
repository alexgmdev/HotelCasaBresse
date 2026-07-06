import { Module } from '@nestjs/common';
import { StaffProfilesController } from './staff-profiles.controller';
import { StaffProfilesService } from './staff-profiles.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [StaffProfilesController],
  providers: [StaffProfilesService],
})
export class StaffProfilesModule {}