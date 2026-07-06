  import { Module } from '@nestjs/common';
  import { ConfigModule, ConfigService } from '@nestjs/config';
  import { ThrottlerModule } from '@nestjs/throttler';
  import configuration from './config/configuration';
  import { validate } from './config/env.validation';
  import { PrismaModule } from './prisma/prisma.module';
  import { RoomsModule } from './modules/rooms/rooms.module';
  import { AvailabilityModule } from './modules/availability/availability.module';
  import { ReservationsModule } from './modules/reservations/reservations.module';
  import { DashboardModule } from './modules/dashboard/dashboard.module';
  import { AuthModule } from './modules/auth/auth.module';
  import { UsersModule } from './modules/users/users.module';
import { StaffProfilesModule } from './modules/staff-profiles/staff-profiles.module';

  @Module({
    imports: [
      ConfigModule.forRoot({
        isGlobal: true,
        load: [configuration],
        validate,
        envFilePath: '.env',
      }),
      ThrottlerModule.forRootAsync({
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => [
          {
            ttl: configService.get<number>('security.rateLimitTtl', 60) * 1000,
            limit: configService.get<number>('security.rateLimitLimit', 100),
          },
        ],
      }),
      PrismaModule,
      RoomsModule,
      AvailabilityModule,
      ReservationsModule,
      DashboardModule,
      AuthModule,
       UsersModule,
    StaffProfilesModule,
      


    ],
  })
  export class AppModule {}