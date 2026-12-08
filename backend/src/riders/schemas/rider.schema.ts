import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RiderDocument = HydratedDocument<Rider>;

export enum RiderAvailability {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
}

export enum RiderVerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

@Schema({ timestamps: true, collection: 'riders' })
export class Rider {
  @Prop({ required: true, unique: true, trim: true })
  riderCode!: string;

  @Prop({ required: true, trim: true })
  name!: string;

  /** Not collected at sign-up any more; seeded demo riders still have one. */
  @Prop({ trim: true })
  phone?: string;

  @Prop({ trim: true, lowercase: true })
  email?: string;

  @Prop({ required: true })
  passwordHash!: string;

  @Prop({
    required: true,
    type: String,
    enum: Object.values(RiderAvailability),
    default: RiderAvailability.OFFLINE,
  })
  availability!: RiderAvailability;

  @Prop({
    required: true,
    type: String,
    enum: Object.values(RiderVerificationStatus),
    default: RiderVerificationStatus.PENDING,
  })
  verificationStatus!: RiderVerificationStatus;

  @Prop()
  lastLatitude?: number;

  @Prop()
  lastLongitude?: number;

  @Prop()
  lastLocationAt?: Date;

  /** Tokens issued before this moment are rejected (set when the password changes). */
  @Prop({ type: Date })
  passwordChangedAt?: Date;

  /** bcrypt hash of the 6-digit reset code; never the code itself. */
  @Prop({ type: String })
  resetCodeHash?: string;

  @Prop({ type: Date })
  resetCodeExpiresAt?: Date;

  @Prop({ type: Number, default: 0 })
  resetCodeAttempts?: number;
}

export const RiderSchema = SchemaFactory.createForClass(Rider);

RiderSchema.index({ email: 1 }, { unique: true, sparse: true });
