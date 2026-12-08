import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Delivery, DeliverySchema } from '../deliveries/schemas/delivery.schema.js';
import { EarningsController } from './earnings.controller.js';
import { EarningsService } from './earnings.service.js';
import {
  EarningsRecord,
  EarningsRecordSchema,
} from './schemas/earnings-record.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: EarningsRecord.name, schema: EarningsRecordSchema },
      { name: Delivery.name, schema: DeliverySchema },
    ]),
  ],
  controllers: [EarningsController],
  providers: [EarningsService],
  exports: [MongooseModule, EarningsService],
})
export class EarningsModule {}
