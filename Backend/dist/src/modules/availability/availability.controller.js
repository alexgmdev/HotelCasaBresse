"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AvailabilityController = void 0;
const common_1 = require("@nestjs/common");
const availability_service_1 = require("./availability.service");
const check_availability_dto_1 = require("./dto/check-availability.dto");
const block_room_dates_dto_1 = require("./dto/block-room-dates.dto");
const remove_room_dates_dto_1 = require("./dto/remove-room-dates.dto");
const public_decorator_1 = require("../auth/decorators/public.decorator");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
let AvailabilityController = class AvailabilityController {
    availabilityService;
    constructor(availabilityService) {
        this.availabilityService = availabilityService;
    }
    checkAvailability(query) {
        return this.availabilityService.checkAvailability(query.checkIn, query.checkOut, query.guests);
    }
    getRoomCalendar(roomId) {
        return this.availabilityService.getRoomCalendar(roomId);
    }
    blockRoomDates(roomId, dto) {
        return this.availabilityService.blockRoomDates(roomId, dto);
    }
    removeRoomDates(roomId, dto) {
        return this.availabilityService.removeRoomDates(roomId, dto);
    }
};
exports.AvailabilityController = AvailabilityController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [check_availability_dto_1.CheckAvailabilityDto]),
    __metadata("design:returntype", void 0)
], AvailabilityController.prototype, "checkAvailability", null);
__decorate([
    (0, roles_decorator_1.Permissions)('availability:read'),
    (0, common_1.Get)('room/:roomId'),
    __param(0, (0, common_1.Param)('roomId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AvailabilityController.prototype, "getRoomCalendar", null);
__decorate([
    (0, roles_decorator_1.Permissions)('availability:write'),
    (0, common_1.Post)('room/:roomId/block'),
    __param(0, (0, common_1.Param)('roomId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, block_room_dates_dto_1.BlockRoomDatesDto]),
    __metadata("design:returntype", void 0)
], AvailabilityController.prototype, "blockRoomDates", null);
__decorate([
    (0, roles_decorator_1.Permissions)('availability:write'),
    (0, common_1.Delete)('room/:roomId/block'),
    __param(0, (0, common_1.Param)('roomId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, remove_room_dates_dto_1.RemoveRoomDatesDto]),
    __metadata("design:returntype", void 0)
], AvailabilityController.prototype, "removeRoomDates", null);
exports.AvailabilityController = AvailabilityController = __decorate([
    (0, common_1.Controller)('availability'),
    __metadata("design:paramtypes", [availability_service_1.AvailabilityService])
], AvailabilityController);
//# sourceMappingURL=availability.controller.js.map