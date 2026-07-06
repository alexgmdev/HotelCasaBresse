import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
  ParseFilePipeBuilder,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { RoomsService } from './rooms.service';
import { AddRoomImageDto } from './dto/add-room-image.dto';
import { UpdateRoomImageDto } from './dto/update-room-image.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Permissions } from '../auth/decorators/roles.decorator';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Public()
  @Get()
  findPublic() {
    return this.roomsService.findPublic();
  }

  @Permissions('rooms:read')
  @Get('admin/all')
  findAll() {
    return this.roomsService.findAll();
  }

  @Permissions('rooms:write')
  @Post('admin')
  create(@Body() createRoomDto: CreateRoomDto) {
    return this.roomsService.create(createRoomDto);
  }

  @Permissions('rooms:write')
  @Patch('admin/:id')
  update(@Param('id') id: string, @Body() updateRoomDto: UpdateRoomDto) {
    return this.roomsService.update(id, updateRoomDto);
  }

  @Permissions('rooms:delete')
  @Delete('admin/:id')
  remove(@Param('id') id: string) {
    return this.roomsService.remove(id);
  }

  @Permissions('rooms:images')
  @Post('admin/:id/images')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  )
  addImage(
    @Param('id') id: string,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({
          fileType: /(jpg|jpeg|png|webp)$/i,
        })
        .addMaxSizeValidator({
          maxSize: 5 * 1024 * 1024,
        })
        .build({
          fileIsRequired: true,
        }),
    )
    file: Express.Multer.File,
    @Body() addRoomImageDto: AddRoomImageDto,
  ) {
    return this.roomsService.addImage(id, file, addRoomImageDto);
  }

  @Permissions('rooms:images')
  @Get('admin/:id/images')
  getRoomImages(@Param('id') id: string) {
    return this.roomsService.getRoomImages(id);
  }

  @Permissions('rooms:images')
  @Patch('admin/:roomId/images/:imageId/cover')
  setCoverImage(
    @Param('roomId') roomId: string,
    @Param('imageId') imageId: string,
  ) {
    return this.roomsService.setCoverImage(roomId, imageId);
  }

  @Permissions('rooms:images')
  @Delete('admin/:roomId/images/:imageId')
  deleteImage(
    @Param('roomId') roomId: string,
    @Param('imageId') imageId: string,
  ) {
    return this.roomsService.deleteImage(roomId, imageId);
  }

  @Permissions('rooms:images')
  @Patch('admin/:roomId/images/:imageId')
  updateImage(
    @Param('roomId') roomId: string,
    @Param('imageId') imageId: string,
    @Body() updateRoomImageDto: UpdateRoomImageDto,
  ) {
    return this.roomsService.updateImage(
      roomId,
      imageId,
      updateRoomImageDto,
    );
  }

  @Public()
  @Get(':slug')
  findOneBySlug(@Param('slug') slug: string) {
    return this.roomsService.findOneBySlug(slug);
  }
}