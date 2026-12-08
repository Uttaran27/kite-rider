import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

import { DeliveryStatus } from '../schemas/delivery.schema.js';

/** Only statuses the rider may set via PATCH (not ASSIGNED / FAILED here). */
const PROGRESS_STATUSES = [
  DeliveryStatus.ARRIVED_AT_PICKUP,
  DeliveryStatus.PICKED_UP,
  DeliveryStatus.ARRIVED_AT_DROPOFF,
  DeliveryStatus.DELIVERED,
] as const;

export class UpdateDeliveryStatusDto {
  @ApiProperty({ enum: PROGRESS_STATUSES, example: DeliveryStatus.ARRIVED_AT_PICKUP })
  @IsIn(PROGRESS_STATUSES)
  status!: (typeof PROGRESS_STATUSES)[number];
}
