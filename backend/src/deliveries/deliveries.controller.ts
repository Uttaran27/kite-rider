import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import {
  CurrentRider,
  type PublicRider,
} from '../auth/decorators/current-rider.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { DeliveriesService } from './deliveries.service.js';
import { ListHistoryQueryDto } from './dto/list-history-query.dto.js';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto.js';
import { VerifyOtpDto } from './dto/verify-otp.dto.js';
import {
  MAX_PROOF_BYTES,
  proofFileFilter,
  proofStorage,
} from './proof-upload.js';

@ApiTags('deliveries')
@ApiBearerAuth('access-token')
@ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
@UseGuards(JwtAuthGuard)
@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Get('available')
  @ApiOperation({ summary: 'List ASSIGNED deliveries for the rider' })
  listAvailable(@CurrentRider() rider: PublicRider) {
    return this.deliveriesService.listAvailable(rider.id);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get the rider’s current active delivery (or null)' })
  getActive(@CurrentRider() rider: PublicRider) {
    return this.deliveriesService.getActive(rider.id);
  }

  @Get('history')
  @ApiOperation({ summary: 'Paginated delivered/failed history' })
  listHistory(
    @CurrentRider() rider: PublicRider,
    @Query() query: ListHistoryQueryDto,
  ) {
    return this.deliveriesService.listHistory(rider.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one delivery owned by the rider' })
  getById(@CurrentRider() rider: PublicRider, @Param('id') id: string) {
    return this.deliveriesService.getById(rider.id, id);
  }

  @Post(':id/accept')
  @ApiOperation({ summary: 'Accept an ASSIGNED delivery' })
  accept(@CurrentRider() rider: PublicRider, @Param('id') id: string) {
    return this.deliveriesService.accept(rider.id, id);
  }

  @Post(':id/reject')
  @ApiOperation({ summary: 'Reject an ASSIGNED delivery (unassigns it)' })
  reject(@CurrentRider() rider: PublicRider, @Param('id') id: string) {
    return this.deliveriesService.reject(rider.id, id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Advance delivery status along the legal path' })
  updateStatus(
    @CurrentRider() rider: PublicRider,
    @Param('id') id: string,
    @Body() dto: UpdateDeliveryStatusDto,
  ) {
    return this.deliveriesService.updateStatus(rider.id, id, dto);
  }

  @Post(':id/verify-otp')
  @ApiOperation({ summary: 'Verify customer OTP at drop-off (demo OTP: 1234)' })
  verifyOtp(
    @CurrentRider() rider: PublicRider,
    @Param('id') id: string,
    @Body() dto: VerifyOtpDto,
  ) {
    return this.deliveriesService.verifyOtp(rider.id, id, dto);
  }

  @Post(':id/proof')
  @ApiOperation({ summary: 'Upload proof-of-delivery photo (JPEG/PNG/WebP, max 5MB)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: proofStorage,
      fileFilter: proofFileFilter,
      limits: { fileSize: MAX_PROOF_BYTES },
    }),
  )
  submitProof(
    @CurrentRider() rider: PublicRider,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.deliveriesService.submitProof(rider.id, id, file);
  }
}
