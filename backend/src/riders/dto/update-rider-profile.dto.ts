import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

/** Only basic fields riders may edit themselves (see PROJECT_PLAN.md). */
export class UpdateRiderProfileDto {
  @ApiPropertyOptional({ example: 'Demo Rider' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @ApiPropertyOptional({ example: 'rohan.sharma@rider.test' })
  @IsOptional()
  @IsEmail()
  email?: string;
}
