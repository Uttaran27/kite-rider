import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model, Types } from 'mongoose';

import { EarningsService } from '../earnings/earnings.service.js';
import {
  canReceiveNewAssignments,
  OFFLINE_NO_NEW_WORK_MESSAGE,
} from '../riders/availability-rules.js';
import {
  Rider,
  RiderDocument,
} from '../riders/schemas/rider.schema.js';
import {
  ACTIVE_STATUSES,
  HISTORY_STATUSES,
} from './delivery-transitions.js';
import {
  getDeliveredBlockReason,
  isValidStatusTransition,
} from './delivery-rules.js';
import { ListHistoryQueryDto } from './dto/list-history-query.dto.js';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto.js';
import { VerifyOtpDto } from './dto/verify-otp.dto.js';
import {
  Delivery,
  DeliveryDocument,
  DeliveryStatus,
} from './schemas/delivery.schema.js';
import { STARTER_DELIVERIES } from './starter-deliveries.js';

@Injectable()
export class DeliveriesService {
  constructor(
    @InjectModel(Delivery.name)
    private readonly deliveryModel: Model<DeliveryDocument>,
    @InjectModel(Rider.name)
    private readonly riderModel: Model<RiderDocument>,
    private readonly earningsService: EarningsService,
  ) {}

  /** Give a freshly registered rider a few ASSIGNED jobs (demo OTP is 1234). Idempotent. */
  async createStarterDeliveries(riderId: string, riderCode: string) {
    const otpHash = await bcrypt.hash('1234', 10);
    const suffix = riderCode.replace(/^RDR-/, '');

    for (const [index, template] of STARTER_DELIVERIES.entries()) {
      const deliveryCode = `DLV-S${suffix}-${index + 1}`;
      await this.deliveryModel
        .updateOne(
          { deliveryCode },
          {
            $setOnInsert: {
              deliveryCode,
              riderId: new Types.ObjectId(riderId),
              status: DeliveryStatus.ASSIGNED,
              pickup: template.pickup,
              dropoff: template.dropoff,
              customer: template.customer,
              otpHash,
              earningsAmount: template.earningsAmount,
            },
          },
          { upsert: true },
        )
        .exec();
    }
  }

  async listAvailable(riderId: string) {
    // Always return ASSIGNED rows so clients can alert offline riders.
    // Accept is still gated by ONLINE (see accept()).
    await this.requireRider(riderId);

    const deliveries = await this.deliveryModel
      .find({
        riderId: new Types.ObjectId(riderId),
        status: DeliveryStatus.ASSIGNED,
      })
      .sort({ createdAt: -1 })
      .exec();

    return {
      success: true,
      message: 'Available deliveries',
      data: { deliveries: deliveries.map((d) => this.toPublic(d)) },
    };
  }

  async getActive(riderId: string) {
    const delivery = await this.deliveryModel
      .findOne({
        riderId: new Types.ObjectId(riderId),
        status: { $in: ACTIVE_STATUSES },
      })
      .exec();

    return {
      success: true,
      message: delivery ? 'Active delivery' : 'No active delivery',
      data: { delivery: delivery ? this.toPublic(delivery) : null },
    };
  }

  async listHistory(riderId: string, query: ListHistoryQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const filter = {
      riderId: new Types.ObjectId(riderId),
      status: { $in: HISTORY_STATUSES },
    };

    const [items, total] = await Promise.all([
      this.deliveryModel
        .find(filter)
        .sort({ completedAt: -1, updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.deliveryModel.countDocuments(filter).exec(),
    ]);

    return {
      success: true,
      message: 'Delivery history',
      data: {
        deliveries: items.map((d) => this.toPublic(d)),
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async getById(riderId: string, deliveryId: string) {
    const delivery = await this.requireOwnedDelivery(riderId, deliveryId);
    return {
      success: true,
      message: 'Delivery retrieved successfully',
      data: { delivery: this.toPublic(delivery) },
    };
  }

  async accept(riderId: string, deliveryId: string) {
    const rider = await this.requireRider(riderId);
    if (!canReceiveNewAssignments(rider.availability)) {
      throw new ForbiddenException(OFFLINE_NO_NEW_WORK_MESSAGE);
    }

    await this.ensureNoActiveDelivery(riderId);

    const updated = await this.deliveryModel
      .findOneAndUpdate(
        {
          _id: this.requireObjectId(deliveryId),
          riderId: new Types.ObjectId(riderId),
          status: DeliveryStatus.ASSIGNED,
        },
        {
          $set: {
            status: DeliveryStatus.ACCEPTED,
            acceptedAt: new Date(),
          },
        },
        { returnDocument: 'after' },
      )
      .exec();

    if (!updated) {
      const existing = await this.deliveryModel
        .findById(this.requireObjectId(deliveryId))
        .exec();
      if (!existing) {
        throw new NotFoundException('Delivery not found.');
      }
      if (existing.riderId?.toString() !== riderId) {
        throw new ForbiddenException('You are not assigned to this delivery.');
      }
      throw new ConflictException('This delivery cannot be accepted.');
    }

    return {
      success: true,
      message: 'Delivery accepted',
      data: { delivery: this.toPublic(updated) },
    };
  }

  async reject(riderId: string, deliveryId: string) {
    const updated = await this.deliveryModel
      .findOneAndUpdate(
        {
          _id: this.requireObjectId(deliveryId),
          riderId: new Types.ObjectId(riderId),
          status: DeliveryStatus.ASSIGNED,
        },
        { $unset: { riderId: 1 } },
        { returnDocument: 'after' },
      )
      .exec();

    if (!updated) {
      throw new ConflictException('Only assigned deliveries can be rejected.');
    }

    return {
      success: true,
      message: 'Delivery rejected',
      data: { delivery: null },
    };
  }

  async updateStatus(
    riderId: string,
    deliveryId: string,
    dto: UpdateDeliveryStatusDto,
  ) {
    const delivery = await this.requireOwnedDelivery(riderId, deliveryId);

    if (!isValidStatusTransition(delivery.status, dto.status)) {
      throw new BadRequestException(
        `Invalid status transition from ${delivery.status} to ${dto.status}.`,
      );
    }

    if (dto.status === DeliveryStatus.DELIVERED) {
      const blockReason = getDeliveredBlockReason(delivery);
      if (blockReason) {
        throw new BadRequestException(blockReason);
      }
    }

    delivery.status = dto.status;
    // Arriving at drop-off starts a fresh OTP step (clears stale verifies left by re-seed).
    if (dto.status === DeliveryStatus.ARRIVED_AT_DROPOFF) {
      delivery.otpVerifiedAt = undefined;
    }
    if (dto.status === DeliveryStatus.DELIVERED) {
      delivery.completedAt = new Date();
    }
    await delivery.save();

    if (dto.status === DeliveryStatus.DELIVERED) {
      await this.earningsService.createFromDeliveredDelivery({
        riderId,
        deliveryId: delivery.id as string,
        deliveryCode: delivery.deliveryCode,
        amount: delivery.earningsAmount,
      });
    }

    return {
      success: true,
      message: 'Delivery status updated',
      data: { delivery: this.toPublic(delivery) },
    };
  }

  async submitProof(
    riderId: string,
    deliveryId: string,
    file: Express.Multer.File | undefined,
  ) {
    if (!file) {
      throw new BadRequestException('Proof image file is required (field name: file).');
    }

    const delivery = await this.requireOwnedDelivery(riderId, deliveryId);
    const allowedStatuses = [
      DeliveryStatus.ARRIVED_AT_DROPOFF,
      DeliveryStatus.DELIVERED,
    ];
    if (!allowedStatuses.includes(delivery.status)) {
      throw new BadRequestException(
        'Proof can be uploaded at drop-off or after delivery.',
      );
    }

    delivery.proofOfDeliveryUrl = `/uploads/${file.filename}`;
    await delivery.save();

    return {
      success: true,
      message: 'Proof of delivery uploaded',
      data: { delivery: this.toPublic(delivery) },
    };
  }

  async verifyOtp(riderId: string, deliveryId: string, dto: VerifyOtpDto) {
    const delivery = await this.requireOwnedDelivery(riderId, deliveryId);

    if (delivery.status !== DeliveryStatus.ARRIVED_AT_DROPOFF) {
      throw new BadRequestException(
        'OTP can only be verified after arriving at drop-off.',
      );
    }
    if (!delivery.otpHash) {
      throw new BadRequestException('This delivery has no OTP on file.');
    }
    if (delivery.otpVerifiedAt) {
      return {
        success: true,
        message: 'OTP already verified',
        data: { delivery: this.toPublic(delivery) },
      };
    }

    const matches = await bcrypt.compare(dto.otp, delivery.otpHash);
    if (!matches) {
      throw new BadRequestException('Incorrect OTP.');
    }

    delivery.otpVerifiedAt = new Date();
    await delivery.save();

    return {
      success: true,
      message: 'OTP verified',
      data: { delivery: this.toPublic(delivery) },
    };
  }

  toPublic(delivery: DeliveryDocument) {
    return {
      id: delivery.id as string,
      deliveryCode: delivery.deliveryCode,
      status: delivery.status,
      pickup: {
        address: delivery.pickup.address,
        instructions: delivery.pickup.instructions,
        latitude: delivery.pickup.latitude,
        longitude: delivery.pickup.longitude,
      },
      dropoff: {
        address: delivery.dropoff.address,
        instructions: delivery.dropoff.instructions,
        latitude: delivery.dropoff.latitude,
        longitude: delivery.dropoff.longitude,
      },
      customer: {
        name: delivery.customer.name,
        phone: delivery.customer.phone,
      },
      earningsAmount: delivery.earningsAmount,
      failureReason: delivery.failureReason,
      proofOfDeliveryUrl: delivery.proofOfDeliveryUrl,
      acceptedAt: delivery.acceptedAt,
      completedAt: delivery.completedAt,
      otpVerified: Boolean(delivery.otpVerifiedAt),
      requiresOtp: Boolean(delivery.otpHash) && !delivery.otpVerifiedAt,
      requiresProof: !delivery.proofOfDeliveryUrl,
    };
  }

  private async ensureNoActiveDelivery(riderId: string) {
    const active = await this.deliveryModel
      .exists({
        riderId: new Types.ObjectId(riderId),
        status: { $in: ACTIVE_STATUSES },
      })
      .exec();
    if (active) {
      throw new ConflictException(
        'Finish your active delivery before accepting another.',
      );
    }
  }

  private async requireRider(riderId: string): Promise<RiderDocument> {
    const rider = await this.riderModel.findById(riderId).exec();
    if (!rider) {
      throw new NotFoundException('Rider not found.');
    }
    return rider;
  }

  private async requireOwnedDelivery(riderId: string, deliveryId: string) {
    const delivery = await this.deliveryModel
      .findById(this.requireObjectId(deliveryId))
      .exec();
    if (!delivery) {
      throw new NotFoundException('Delivery not found.');
    }
    if (delivery.riderId?.toString() !== riderId) {
      throw new ForbiddenException('You are not assigned to this delivery.');
    }
    return delivery;
  }

  private requireObjectId(id: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid delivery id.');
    }
    return new Types.ObjectId(id);
  }
}
