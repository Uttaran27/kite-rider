import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type DeliveryDocument = HydratedDocument<Delivery>;

export enum DeliveryStatus {
  ASSIGNED = 'ASSIGNED',
  ACCEPTED = 'ACCEPTED',
  ARRIVED_AT_PICKUP = 'ARRIVED_AT_PICKUP',
  PICKED_UP = 'PICKED_UP',
  ARRIVED_AT_DROPOFF = 'ARRIVED_AT_DROPOFF',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
}

@Schema({ _id: false })
export class DeliveryLocation {
  @Prop({ required: true, trim: true })
  address!: string;

  @Prop()
  latitude?: number;

  @Prop()
  longitude?: number;

  @Prop({ trim: true })
  instructions?: string;
}

@Schema({ _id: false })
export class DeliveryCustomer {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ trim: true })
  phone?: string;
}

@Schema({ timestamps: true, collection: 'deliveries' })
export class Delivery {
  @Prop({ required: true, unique: true, trim: true })
  deliveryCode!: string;

  @Prop({ type: Types.ObjectId, ref: 'Rider' })
  riderId?: Types.ObjectId;

  @Prop({
    required: true,
    type: String,
    enum: Object.values(DeliveryStatus),
    default: DeliveryStatus.ASSIGNED,
  })
  status!: DeliveryStatus;

  @Prop({ type: DeliveryLocation, required: true })
  pickup!: DeliveryLocation;

  @Prop({ type: DeliveryLocation, required: true })
  dropoff!: DeliveryLocation;

  @Prop({ type: DeliveryCustomer, required: true })
  customer!: DeliveryCustomer;

  @Prop()
  otpHash?: string;

  /** Set after a successful POST /deliveries/:id/verify-otp. */
  @Prop()
  otpVerifiedAt?: Date;

  @Prop({ required: true, min: 0 })
  earningsAmount!: number;

  @Prop({ trim: true })
  failureReason?: string;

  @Prop()
  proofOfDeliveryUrl?: string;

  @Prop()
  acceptedAt?: Date;

  @Prop()
  completedAt?: Date;
}

export const DeliverySchema = SchemaFactory.createForClass(Delivery);

DeliverySchema.index({ status: 1, riderId: 1 });
DeliverySchema.index({ riderId: 1, completedAt: -1 });
