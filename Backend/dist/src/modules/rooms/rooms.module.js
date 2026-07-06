"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomsModule = void 0;
const common_1 = require("@nestjs/common");
const rooms_controller_1 = require("./rooms.controller");
const rooms_service_1 = require("./rooms.service");
const rate_plans_controller_1 = require("./rate-plans.controller");
const rate_plans_service_1 = require("./rate-plans.service");
const uploads_module_1 = require("../uploads/uploads.module");
let RoomsModule = class RoomsModule {
};
exports.RoomsModule = RoomsModule;
exports.RoomsModule = RoomsModule = __decorate([
    (0, common_1.Module)({
        imports: [uploads_module_1.UploadsModule],
        controllers: [rooms_controller_1.RoomsController, rate_plans_controller_1.RatePlansController],
        providers: [rooms_service_1.RoomsService, rate_plans_service_1.RatePlansService],
        exports: [rooms_service_1.RoomsService, rate_plans_service_1.RatePlansService],
    })
], RoomsModule);
//# sourceMappingURL=rooms.module.js.map