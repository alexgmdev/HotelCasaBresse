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
exports.RoomsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const create_room_dto_1 = require("./dto/create-room.dto");
const update_room_dto_1 = require("./dto/update-room.dto");
const rooms_service_1 = require("./rooms.service");
const add_room_image_dto_1 = require("./dto/add-room-image.dto");
const update_room_image_dto_1 = require("./dto/update-room-image.dto");
const public_decorator_1 = require("../auth/decorators/public.decorator");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
let RoomsController = class RoomsController {
    roomsService;
    constructor(roomsService) {
        this.roomsService = roomsService;
    }
    findPublic() {
        return this.roomsService.findPublic();
    }
    findAll() {
        return this.roomsService.findAll();
    }
    create(createRoomDto) {
        return this.roomsService.create(createRoomDto);
    }
    update(id, updateRoomDto) {
        return this.roomsService.update(id, updateRoomDto);
    }
    remove(id) {
        return this.roomsService.remove(id);
    }
    addImage(id, file, addRoomImageDto) {
        return this.roomsService.addImage(id, file, addRoomImageDto);
    }
    getRoomImages(id) {
        return this.roomsService.getRoomImages(id);
    }
    setCoverImage(roomId, imageId) {
        return this.roomsService.setCoverImage(roomId, imageId);
    }
    deleteImage(roomId, imageId) {
        return this.roomsService.deleteImage(roomId, imageId);
    }
    updateImage(roomId, imageId, updateRoomImageDto) {
        return this.roomsService.updateImage(roomId, imageId, updateRoomImageDto);
    }
    findOneBySlug(slug) {
        return this.roomsService.findOneBySlug(slug);
    }
};
exports.RoomsController = RoomsController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "findPublic", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:read'),
    (0, common_1.Get)('admin/all'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "findAll", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:write'),
    (0, common_1.Post)('admin'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_room_dto_1.CreateRoomDto]),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "create", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:write'),
    (0, common_1.Patch)('admin/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_room_dto_1.UpdateRoomDto]),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "update", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:delete'),
    (0, common_1.Delete)('admin/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "remove", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:images'),
    (0, common_1.Post)('admin/:id/images'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', {
        storage: (0, multer_1.memoryStorage)(),
        limits: {
            fileSize: 5 * 1024 * 1024,
        },
    })),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFile)(new common_1.ParseFilePipeBuilder()
        .addFileTypeValidator({
        fileType: /(jpg|jpeg|png|webp)$/i,
    })
        .addMaxSizeValidator({
        maxSize: 5 * 1024 * 1024,
    })
        .build({
        fileIsRequired: true,
    }))),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, add_room_image_dto_1.AddRoomImageDto]),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "addImage", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:images'),
    (0, common_1.Get)('admin/:id/images'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "getRoomImages", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:images'),
    (0, common_1.Patch)('admin/:roomId/images/:imageId/cover'),
    __param(0, (0, common_1.Param)('roomId')),
    __param(1, (0, common_1.Param)('imageId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "setCoverImage", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:images'),
    (0, common_1.Delete)('admin/:roomId/images/:imageId'),
    __param(0, (0, common_1.Param)('roomId')),
    __param(1, (0, common_1.Param)('imageId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "deleteImage", null);
__decorate([
    (0, roles_decorator_1.Permissions)('rooms:images'),
    (0, common_1.Patch)('admin/:roomId/images/:imageId'),
    __param(0, (0, common_1.Param)('roomId')),
    __param(1, (0, common_1.Param)('imageId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_room_image_dto_1.UpdateRoomImageDto]),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "updateImage", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)(':slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RoomsController.prototype, "findOneBySlug", null);
exports.RoomsController = RoomsController = __decorate([
    (0, common_1.Controller)('rooms'),
    __metadata("design:paramtypes", [rooms_service_1.RoomsService])
], RoomsController);
//# sourceMappingURL=rooms.controller.js.map