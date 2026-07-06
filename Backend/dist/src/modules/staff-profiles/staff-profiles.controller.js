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
exports.StaffProfilesController = void 0;
const common_1 = require("@nestjs/common");
const staff_profiles_service_1 = require("./staff-profiles.service");
const create_staff_profile_dto_1 = require("./dto/create-staff-profile.dto");
const update_staff_profile_dto_1 = require("./dto/update-staff-profile.dto");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
let StaffProfilesController = class StaffProfilesController {
    staffProfilesService;
    constructor(staffProfilesService) {
        this.staffProfilesService = staffProfilesService;
    }
    findAll() {
        return this.staffProfilesService.findAll();
    }
    findAllPermissions() {
        return this.staffProfilesService.findAllPermissions();
    }
    findAllCapabilities() {
        return this.staffProfilesService.findAllCapabilities();
    }
    findOne(id) {
        return this.staffProfilesService.findOne(id);
    }
    create(dto) {
        return this.staffProfilesService.create(dto);
    }
    update(id, dto) {
        return this.staffProfilesService.update(id, dto);
    }
    remove(id) {
        return this.staffProfilesService.remove(id);
    }
};
exports.StaffProfilesController = StaffProfilesController;
__decorate([
    (0, roles_decorator_1.Permissions)('staff:read'),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StaffProfilesController.prototype, "findAll", null);
__decorate([
    (0, roles_decorator_1.Permissions)('staff:read'),
    (0, common_1.Get)('permissions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StaffProfilesController.prototype, "findAllPermissions", null);
__decorate([
    (0, roles_decorator_1.Permissions)('staff:read'),
    (0, common_1.Get)('capabilities'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StaffProfilesController.prototype, "findAllCapabilities", null);
__decorate([
    (0, roles_decorator_1.Permissions)('staff:read'),
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], StaffProfilesController.prototype, "findOne", null);
__decorate([
    (0, roles_decorator_1.Permissions)('staff:write'),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_staff_profile_dto_1.CreateStaffProfileDto]),
    __metadata("design:returntype", void 0)
], StaffProfilesController.prototype, "create", null);
__decorate([
    (0, roles_decorator_1.Permissions)('staff:write'),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_staff_profile_dto_1.UpdateStaffProfileDto]),
    __metadata("design:returntype", void 0)
], StaffProfilesController.prototype, "update", null);
__decorate([
    (0, roles_decorator_1.Permissions)('staff:write'),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], StaffProfilesController.prototype, "remove", null);
exports.StaffProfilesController = StaffProfilesController = __decorate([
    (0, common_1.Controller)('staff-profiles'),
    __metadata("design:paramtypes", [staff_profiles_service_1.StaffProfilesService])
], StaffProfilesController);
//# sourceMappingURL=staff-profiles.controller.js.map