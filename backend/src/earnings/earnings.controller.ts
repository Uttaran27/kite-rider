import { Controller, Get, Query, UseGuards } from '@nestjs/common';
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
import {
  DAILY_EARNINGS_DEFAULT_DAYS,
  DailyEarningsQueryDto,
} from './dto/daily-earnings-query.dto.js';
import { ListEarningsQueryDto } from './dto/list-earnings-query.dto.js';
import { EarningsService } from './earnings.service.js';

@ApiTags('earnings')
@ApiBearerAuth('access-token')
@ApiUnauthorizedResponse({ description: 'Missing or invalid JWT' })
@UseGuards(JwtAuthGuard)
@Controller('earnings')
export class EarningsController {
  constructor(private readonly earningsService: EarningsService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Dashboard earnings totals for the rider' })
  getSummary(@CurrentRider() rider: PublicRider) {
    return this.earningsService.getSummary(rider.id);
  }

  @Get('history')
  @ApiOperation({ summary: 'Paginated earnings history (optional status filter)' })
  listHistory(
    @CurrentRider() rider: PublicRider,
    @Query() query: ListEarningsQueryDto,
  ) {
    return this.earningsService.listHistory(rider.id, query);
  }

  @Get('daily')
  @ApiOperation({ summary: 'Earnings and delivery counts per day for the chart' })
  getDaily(
    @CurrentRider() rider: PublicRider,
    @Query() query: DailyEarningsQueryDto,
  ) {
    return this.earningsService.getDailyHistory(
      rider.id,
      query.days ?? DAILY_EARNINGS_DEFAULT_DAYS,
    );
  }
}
