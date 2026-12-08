import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type EarningsRecordDocument = HydratedDocument<EarningsRecord>;

export enum EarningsStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  PAID = 'PAID',
}

@Schema({ timestamps: true, collection: 'earnings_records' })
export class EarningsRecord {
  @Prop({ type: Types.ObjectId, ref: 'Rider', required: true, index: true })
  riderId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Delivery', required: true, unique: true })
  deliveryId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  deliveryCode!: string;

  @Prop({ required: true, min: 0 })
  amount!: number;

  @Prop({
    required: true,
    type: String,
    enum: Object.values(EarningsStatus),
    default: EarningsStatus.PENDING,
  })
  status!: EarningsStatus;

  /** Calendar date the earning is attributed to (YYYY-MM-DD, local seed/demo). */
  @Prop({ required: true, trim: true })
  earnedOn!: string;
}

export const EarningsRecordSchema = SchemaFactory.createForClass(EarningsRecord);

EarningsRecordSchema.index({ riderId: 1, earnedOn: -1 });
EarningsRecordSchema.index({ riderId: 1, status: 1 });
