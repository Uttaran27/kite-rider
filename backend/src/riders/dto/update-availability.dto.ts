import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

import { RiderAvailability } from '../schemas/rider.schema.js';

export class UpdateAvailabilityDto {
  @ApiProperty({ enum: RiderAvailability, example: RiderAvailability.ONLINE })
  @IsEnum(RiderAvailability)
  availability!: RiderAvailability;
}
