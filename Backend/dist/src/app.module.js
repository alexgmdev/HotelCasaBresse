"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const throttler_1 = require("@nestjs/throttler");
const configuration_1 = __importDefault(require("./config/configuration"));
const env_validation_1 = require("./config/env.validation");
const prisma_module_1 = require("./prisma/prisma.module");
const rooms_module_1 = require("./modules/rooms/rooms.module");
const availability_module_1 = require("./modules/availability/availability.module");
const reservations_module_1 = require("./modules/reservations/reservations.module");
const dashboard_module_1 = require("./modules/dashboard/dashboard.module");
const auth_module_1 = require("./modules/auth/auth.module");
const users_module_1 = require("./modules/users/users.module");
const staff_profiles_module_1 = require("./modules/staff-profiles/staff-profiles.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [configuration_1.default],
                validate: env_validation_1.validate,
                envFilePath: '.env',
            }),
            throttler_1.ThrottlerModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (configService) => [
                    {
                        ttl: configService.get('security.rateLimitTtl', 60) * 1000,
                        limit: configService.get('security.rateLimitLimit', 100),
                    },
                ],
            }),
            prisma_module_1.PrismaModule,
            rooms_module_1.RoomsModule,
            availability_module_1.AvailabilityModule,
            reservations_module_1.ReservationsModule,
            dashboard_module_1.DashboardModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            staff_profiles_module_1.StaffProfilesModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map