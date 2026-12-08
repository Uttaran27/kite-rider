import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import {
  CurrentRider,
  type PublicRider,
} from '../auth/decorators/current-rider.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { UpdateAvailabilityDto } from './dto/update-availability.dto.js';
import { UpdateLocationDto } from './dto/update-location.dto.js';
import { UpdateRiderProfileDto } from './dto/update-rider-profile.dto.js';
import { RidersService } from './riders.service.js';

@ApiTags('riders')
@ApiBearerAuth('access-token')
@ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
@UseGuards(JwtAuthGuard)
@Controller('riders')
export class RidersController {
  constructor(private readonly ridersService: RidersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get the authenticated rider profile' })
  getMe(@CurrentRider() rider: PublicRider) {
    return this.ridersService.getProfile(rider.id);
  }

  @Patch('me')
  @ApiOperation({
    summary: 'Update allowed profile fields (name, email)',
  })
  updateMe(
    @CurrentRider() rider: PublicRider,
    @Body() dto: UpdateRiderProfileDto,
  ) {
    return this.ridersService.updateProfile(rider.id, dto);
  }

  @Patch('me/availability')
  @ApiOperation({ summary: 'Set rider availability ONLINE or OFFLINE' })
  updateAvailability(
    @CurrentRider() rider: PublicRider,
    @Body() dto: UpdateAvailabilityDto,
  ) {
    return this.ridersService.updateAvailability(rider.id, dto);
  }

  @Post('me/location')
  @ApiOperation({
    summary: 'Submit rider GPS coordinates (foreground, during active delivery)',
  })
  updateLocation(
    @CurrentRider() rider: PublicRider,
    @Body() dto: UpdateLocationDto,
  ) {
    return this.ridersService.updateLocation(rider.id, dto);
  }
}
