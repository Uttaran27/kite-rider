import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import type { PublicRider } from '../auth/decorators/current-rider.decorator.js';
import { Delivery, DeliveryDocument } from '../deliveries/schemas/delivery.schema.js';
import { ACTIVE_STATUSES } from '../deliveries/delivery-transitions.js';
import { UpdateAvailabilityDto } from './dto/update-availability.dto.js';
import { UpdateLocationDto } from './dto/update-location.dto.js';
import { UpdateRiderProfileDto } from './dto/update-rider-profile.dto.js';
import { normalizeEmail } from './identifier.js';
import {
  LocationUpdate,
  LocationUpdateDocument,
} from './schemas/location-update.schema.js';
import {
  Rider,
  RiderAvailability,
  RiderDocument,
  RiderVerificationStatus,
} from './schemas/rider.schema.js';

@Injectable()
export class RidersService {
  constructor(
    @InjectModel(Rider.name) private readonly riderModel: Model<RiderDocument>,
    @InjectModel(LocationUpdate.name)
    private readonly locationModel: Model<LocationUpdateDocument>,
    @InjectModel(Delivery.name)
    private readonly deliveryModel: Model<DeliveryDocument>,
  ) {}

  async findById(id: string): Promise<RiderDocument | null> {
    return this.riderModel.findById(id).exec();
  }

  /** Look up by email (the only login identifier). */
  async findByEmail(email: string): Promise<RiderDocument | null> {
    const normalized = normalizeEmail(email);
    if (!normalized) {
      return null;
    }
    return this.riderModel.findOne({ email: normalized }).exec();
  }

  /**
   * Create a self-registered rider. New riders start OFFLINE and unverified,
   * like a real onboarding flow; verification is a hub/supervisor step.
   */
  async createRider(input: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<RiderDocument> {
    const email = normalizeEmail(input.email);

    const taken = await this.riderModel.findOne({ email }).exec();
    if (taken) {
      throw new ConflictException('An account with this email already exists.');
    }

    // riderCode is unique; two sign-ups at once can pick the same next number,
    // so retry on a duplicate-key error instead of failing the request.
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const riderCode = await this.nextRiderCode();
      try {
        return await this.riderModel.create({
          riderCode,
          name: input.name.trim(),
          email,
          passwordHash: input.passwordHash,
          availability: RiderAvailability.OFFLINE,
          verificationStatus: RiderVerificationStatus.PENDING,
        });
      } catch (error) {
        const duplicate = error as { code?: number; keyPattern?: Record<string, unknown> };
        if (duplicate.code !== 11000) {
          throw error;
        }
        if (duplicate.keyPattern && !('riderCode' in duplicate.keyPattern)) {
          throw new ConflictException('An account with this email already exists.');
        }
      }
    }
    throw new ConflictException('Could not create the account. Please try again.');
  }

  async storeResetCode(riderId: string, codeHash: string, expiresAt: Date) {
    await this.riderModel
      .updateOne(
        { _id: riderId },
        {
          $set: {
            resetCodeHash: codeHash,
            resetCodeExpiresAt: expiresAt,
            resetCodeAttempts: 0,
          },
        },
      )
      .exec();
  }

  /**
   * Atomically count one reset-code guess and return the rider only if the code
   * is still valid. Doing this in a single DB operation means parallel guesses
   * cannot exceed the attempt limit.
   */
  async consumeResetAttempt(
    riderId: string,
    maxAttempts: number,
    now: Date = new Date(),
  ): Promise<RiderDocument | null> {
    return this.riderModel
      .findOneAndUpdate(
        {
          _id: riderId,
          resetCodeHash: { $exists: true, $ne: null },
          resetCodeExpiresAt: { $gt: now },
          resetCodeAttempts: { $lt: maxAttempts },
        },
        { $inc: { resetCodeAttempts: 1 } },
        { returnDocument: 'after' },
      )
      .exec();
  }

  /** Set a new password, retire any reset code, and invalidate older tokens. */
  async setPassword(riderId: string, passwordHash: string) {
    await this.riderModel
      .updateOne(
        { _id: riderId },
        {
          $set: { passwordHash, passwordChangedAt: new Date() },
          $unset: { resetCodeHash: 1, resetCodeExpiresAt: 1, resetCodeAttempts: 1 },
        },
      )
      .exec();
  }

  private async nextRiderCode(): Promise<string> {
    const latest = await this.riderModel
      .findOne({ riderCode: /^RDR-\d+$/ })
      .sort({ riderCode: -1 })
      .select('riderCode')
      .lean()
      .exec();
    const lastNumber = latest ? Number(latest.riderCode.slice(4)) : 1000;
    return `RDR-${lastNumber + 1}`;
  }

  async getProfile(riderId: string) {
    const rider = await this.requireRider(riderId);
    return {
      success: true,
      message: 'Rider profile',
      data: { rider: this.toPublicRider(rider) },
    };
  }

  async updateProfile(riderId: string, dto: UpdateRiderProfileDto) {
    const rider = await this.requireRider(riderId);

    if (dto.email !== undefined) {
      const normalizedEmail = dto.email.trim().toLowerCase();
      const existing = await this.riderModel
        .findOne({ email: normalizedEmail, _id: { $ne: rider._id } })
        .exec();
      if (existing) {
        throw new ConflictException('Email is already in use.');
      }
      rider.email = normalizedEmail;
    }

    if (dto.name !== undefined) {
      rider.name = dto.name.trim();
    }

    await rider.save();

    return {
      success: true,
      message: 'Profile updated',
      data: { rider: this.toPublicRider(rider) },
    };
  }

  async updateAvailability(riderId: string, dto: UpdateAvailabilityDto) {
    const rider = await this.requireRider(riderId);
    rider.availability = dto.availability;
    await rider.save();

    return {
      success: true,
      message: 'Availability updated',
      data: { rider: this.toPublicRider(rider) },
    };
  }

  async updateLocation(riderId: string, dto: UpdateLocationDto) {
    const rider = await this.requireRider(riderId);

    let deliveryObjectId: Types.ObjectId | undefined;
    if (dto.deliveryId) {
      if (!Types.ObjectId.isValid(dto.deliveryId)) {
        throw new BadRequestException('Invalid delivery id.');
      }
      deliveryObjectId = new Types.ObjectId(dto.deliveryId);
      const delivery = await this.deliveryModel.findById(deliveryObjectId).exec();
      if (!delivery) {
        throw new NotFoundException('Delivery not found.');
      }
      if (delivery.riderId?.toString() !== riderId) {
        throw new ForbiddenException('You are not assigned to this delivery.');
      }
      if (!ACTIVE_STATUSES.includes(delivery.status)) {
        throw new BadRequestException(
          'Location updates are only accepted during an active delivery.',
        );
      }
    }

    const recordedAt = new Date();
    rider.lastLatitude = dto.latitude;
    rider.lastLongitude = dto.longitude;
    rider.lastLocationAt = recordedAt;
    await rider.save();

    const ping = await this.locationModel.create({
      riderId: rider._id,
      deliveryId: deliveryObjectId,
      latitude: dto.latitude,
      longitude: dto.longitude,
      recordedAt,
    });

    return {
      success: true,
      message: 'Location recorded',
      data: {
        location: {
          id: ping.id as string,
          latitude: ping.latitude,
          longitude: ping.longitude,
          deliveryId: ping.deliveryId?.toString(),
          recordedAt: ping.recordedAt,
        },
        rider: this.toPublicRider(rider),
      },
    };
  }

  toPublicRider(rider: RiderDocument): PublicRider {
    return {
      id: rider.id as string,
      riderCode: rider.riderCode,
      name: rider.name,
      phone: rider.phone ?? undefined,
      email: rider.email ?? undefined,
      availability: rider.availability,
      verificationStatus: rider.verificationStatus,
    };
  }

  private async requireRider(riderId: string): Promise<RiderDocument> {
    const rider = await this.findById(riderId);
    if (!rider) {
      throw new NotFoundException('Rider not found.');
    }
    return rider;
  }
}
