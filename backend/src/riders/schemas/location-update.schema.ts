import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type LocationUpdateDocument = HydratedDocument<LocationUpdate>;

@Schema({ timestamps: true, collection: 'location_updates' })
export class LocationUpdate {
  @Prop({ type: Types.ObjectId, ref: 'Rider', required: true, index: true })
  riderId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Delivery' })
  deliveryId?: Types.ObjectId;

  @Prop({ required: true })
  latitude!: number;

  @Prop({ required: true })
  longitude!: number;

  @Prop({ required: true, default: () => new Date() })
  recordedAt!: Date;
}

export const LocationUpdateSchema = SchemaFactory.createForClass(LocationUpdate);

LocationUpdateSchema.index({ riderId: 1, recordedAt: -1 });
LocationUpdateSchema.index({ deliveryId: 1, recordedAt: -1 });
