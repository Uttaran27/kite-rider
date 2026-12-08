import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { EarningsModule } from '../earnings/earnings.module.js';
import { Rider, RiderSchema } from '../riders/schemas/rider.schema.js';
import { DeliveriesController } from './deliveries.controller.js';
import { DeliveriesService } from './deliveries.service.js';
import { Delivery, DeliverySchema } from './schemas/delivery.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Delivery.name, schema: DeliverySchema },
      { name: Rider.name, schema: RiderSchema },
    ]),
    EarningsModule,
  ],
  controllers: [DeliveriesController],
  providers: [DeliveriesService],
  exports: [MongooseModule, DeliveriesService],
})
export class DeliveriesModule {}
