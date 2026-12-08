import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  Delivery,
  DeliverySchema,
} from '../deliveries/schemas/delivery.schema.js';
import { RidersController } from './riders.controller.js';
import { RidersService } from './riders.service.js';
import {
  LocationUpdate,
  LocationUpdateSchema,
} from './schemas/location-update.schema.js';
import { Rider, RiderSchema } from './schemas/rider.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Rider.name, schema: RiderSchema },
      { name: LocationUpdate.name, schema: LocationUpdateSchema },
      { name: Delivery.name, schema: DeliverySchema },
    ]),
  ],
  controllers: [RidersController],
  providers: [RidersService],
  exports: [MongooseModule, RidersService],
})
export class RidersModule {}
