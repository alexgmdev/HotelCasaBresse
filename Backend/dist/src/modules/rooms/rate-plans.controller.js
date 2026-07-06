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
exports.RatePlansController = void 0;
const common_1 = require("@nestjs/common");
const rate_plans_service_1 = require("./rate-plans.service");
const create_rate_plan_dto_1 = require("./dto/create-rate-plan.dto");
const update_rate_plan_dto_1 = require("./dto/update-rate-plan.dto");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
let RatePlansController = class RatePlansController {
    ratePlansService;
    constructor(ratePlansService) {
        this.ratePlansService = ratePlansService;
    }
    findAll(roomId) {
        return this.ratePlansService.findAll(roomId);
    }
    findOne(roomId, id) {
        return this.ratePlansService.findOne(roomId, id);
    }
    create(roomId, dto) {
        return this.ratePlansService.create(roomId, dto);
    }
    update(roomId, id, dto) {
        return this.ratePlansService.update(roomId, id, dto);
    }
    remove(roomId, id) {
        return this.ratePlansService.remove(roomId, id);
    }
};
exports.RatePlansController = RatePlansController;
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:read'),
    (0, common_1.Get)(),
    __param(0, (0, common_1.Param)('roomId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RatePlansController.prototype, "findAll", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:read'),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('roomId')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RatePlansController.prototype, "findOne", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:write'),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Param)('roomId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_rate_plan_dto_1.CreateRatePlanDto]),
    __metadata("design:returntype", void 0)
], RatePlansController.prototype, "create", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:write'),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('roomId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_rate_plan_dto_1.UpdateRatePlanDto]),
    __metadata("design:returntype", void 0)
], RatePlansController.prototype, "update", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:delete'),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('roomId')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RatePlansController.prototype, "remove", null);
exports.RatePlansController = RatePlansController = __decorate([
    (0, common_1.Controller)('rooms/:roomId/rate-plans'),
    __metadata("design:paramtypes", [rate_plans_service_1.RatePlansService])
], RatePlansController);
//# sourceMappingURL=rate-plans.controller.js.map