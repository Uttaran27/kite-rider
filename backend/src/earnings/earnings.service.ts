import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { calendarDateIso } from '../common/calendar-date.js';
import { ACTIVE_STATUSES } from '../deliveries/delivery-transitions.js';
import {
  Delivery,
  DeliveryDocument,
  DeliveryStatus,
} from '../deliveries/schemas/delivery.schema.js';
import { buildDailySeries, recentCalendarDates } from './daily-series.js';
import { ListEarningsQueryDto } from './dto/list-earnings-query.dto.js';
import {
  EarningsRecord,
  EarningsRecordDocument,
  EarningsStatus,
} from './schemas/earnings-record.schema.js';

type CreateFromDeliveryInput = {
  riderId: string;
  deliveryId: string;
  deliveryCode: string;
  amount: number;
  earnedOn?: string;
  status?: EarningsStatus;
};

@Injectable()
export class EarningsService {
  constructor(
    @InjectModel(EarningsRecord.name)
    private readonly earningsModel: Model<EarningsRecordDocument>,
    @InjectModel(Delivery.name)
    private readonly deliveryModel: Model<DeliveryDocument>,
  ) {}

  /** Idempotent: one earnings row per delivery. */
  async createFromDeliveredDelivery(input: CreateFromDeliveryInput) {
    const existing = await this.earningsModel
      .findOne({ deliveryId: new Types.ObjectId(input.deliveryId) })
      .exec();
    if (existing) {
      return existing;
    }

    return this.earningsModel.create({
      riderId: new Types.ObjectId(input.riderId),
      deliveryId: new Types.ObjectId(input.deliveryId),
      deliveryCode: input.deliveryCode,
      amount: input.amount,
      status: input.status ?? EarningsStatus.PENDING,
      earnedOn: input.earnedOn ?? this.todayIsoDate(),
    });
  }

  async getSummary(riderId: string) {
    const riderObjectId = new Types.ObjectId(riderId);
    const today = this.todayIsoDate();

    const records = await this.earningsModel.find({ riderId: riderObjectId }).exec();

    const sumStatus = (status: EarningsStatus) =>
      records
        .filter((record) => record.status === status)
        .reduce((total, record) => total + record.amount, 0);

    const todayRecords = records.filter((record) => record.earnedOn === today);
    const todayEarnings = todayRecords.reduce(
      (total, record) => total + record.amount,
      0,
    );

    // Completed count for "today" comes from earnings rows dated today
    // (created when a delivery is marked DELIVERED).
    const todayCompletedCount = todayRecords.length;

    // Jobs the rider still has to finish: assigned, or in progress but not yet delivered or failed.
    const openStatuses = [DeliveryStatus.ASSIGNED, ...ACTIVE_STATUSES];
    const openDeliveries = await this.deliveryModel
      .find({ riderId: riderObjectId, status: { $in: openStatuses } })
      .select('earningsAmount')
      .lean()
      .exec();

    return {
      success: true,
      message: 'Earnings summary',
      data: {
        today: today,
        todayEarnings,
        todayCompletedCount,
        pendingTotal: sumStatus(EarningsStatus.PENDING),
        approvedTotal: sumStatus(EarningsStatus.APPROVED),
        paidTotal: sumStatus(EarningsStatus.PAID),
        lifetimeTotal: records.reduce((total, record) => total + record.amount, 0),
        openCount: openDeliveries.length,
        openAmount: openDeliveries.reduce(
          (total, delivery) => total + delivery.earningsAmount,
          0,
        ),
      },
    };
  }

  async listHistory(riderId: string, query: ListEarningsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const filter: Record<string, unknown> = {
      riderId: new Types.ObjectId(riderId),
    };
    if (query.status) {
      filter.status = query.status;
    }

    const [items, total] = await Promise.all([
      this.earningsModel
        .find(filter)
        .sort({ earnedOn: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      this.earningsModel.countDocuments(filter).exec(),
    ]);

    return {
      success: true,
      message: 'Earnings history',
      data: {
        records: items.map((record) => this.toPublic(record)),
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  /** Earnings per calendar day (IST) for the last `days` days, including empty days. */
  async getDailyHistory(riderId: string, days: number) {
    const dates = recentCalendarDates(days);
    const from = dates[0];
    const to = dates[dates.length - 1];

    const records = await this.earningsModel
      .find({
        riderId: new Types.ObjectId(riderId),
        earnedOn: { $gte: from, $lte: to },
      })
      .select('earnedOn amount')
      .lean()
      .exec();

    const series = buildDailySeries(dates, records);

    return {
      success: true,
      message: 'Daily earnings',
      data: {
        from,
        to,
        days: series,
        totalAmount: series.reduce((total, day) => total + day.amount, 0),
        totalDeliveries: series.reduce((total, day) => total + day.deliveries, 0),
      },
    };
  }

  toPublic(record: EarningsRecordDocument) {
    return {
      id: record.id as string,
      deliveryId: record.deliveryId.toString(),
      deliveryCode: record.deliveryCode,
      amount: record.amount,
      status: record.status,
      earnedOn: record.earnedOn,
    };
  }

  todayIsoDate(): string {
    // Fixed IST calendar day — avoids UTC midnight skew (earnedOn "yesterday").
    return calendarDateIso();
  }
}
