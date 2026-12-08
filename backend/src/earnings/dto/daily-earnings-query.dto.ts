import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export const DAILY_EARNINGS_DEFAULT_DAYS = 14;
export const DAILY_EARNINGS_MAX_DAYS = 90;

export class DailyEarningsQueryDto {
  @ApiPropertyOptional({
    default: DAILY_EARNINGS_DEFAULT_DAYS,
    minimum: 1,
    maximum: DAILY_EARNINGS_MAX_DAYS,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(DAILY_EARNINGS_MAX_DAYS)
  days?: number = DAILY_EARNINGS_DEFAULT_DAYS;
}
