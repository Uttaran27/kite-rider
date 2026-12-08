/**
 * Idempotent demo seed for local development.
 * Run: npm run seed
 *
 * Creates two sample riders with their own credentials and their own jobs so
 * you can demo "log in as rider A / log out / log in as rider B".
 * Anyone else can create their own account from the app's sign-up screen.
 *
 * All names, emails, phones and passwords below are fictional test data.
 */
import bcrypt from 'bcrypt';
import mongoose, { Types } from 'mongoose';

import {
  Delivery,
  DeliverySchema,
  DeliveryStatus,
} from '../deliveries/schemas/delivery.schema.js';
import {
  EarningsRecord,
  EarningsRecordSchema,
  EarningsStatus,
} from '../earnings/schemas/earnings-record.schema.js';
import {
  Rider,
  RiderAvailability,
  RiderSchema,
  RiderVerificationStatus,
} from '../riders/schemas/rider.schema.js';

/** Customer handover OTP used by every seeded job (not a login credential). */
const DEMO_OTP = '1234';

type SeedPoint = {
  address: string;
  instructions?: string;
  latitude: number;
  longitude: number;
};

type SeedDelivery = {
  deliveryCode: string;
  status: DeliveryStatus;
  pickup: SeedPoint;
  dropoff: SeedPoint;
  customer: { name: string; phone?: string };
  earningsAmount: number;
  failureReason?: string;
  withOtp?: boolean;
  /** Hours before now; used for acceptedAt / completedAt on past jobs. */
  acceptedHoursAgo?: number;
  completedHoursAgo?: number;
};

type SeedEarning = {
  deliveryCode: string;
  status: EarningsStatus;
  /** 0 = today, 1 = yesterday ... */
  daysAgo: number;
};

type SeedRider = {
  riderCode: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  availability: RiderAvailability;
  deliveries: SeedDelivery[];
  earnings: SeedEarning[];
};

function point(
  address: string,
  latitude: number,
  longitude: number,
  instructions?: string,
): SeedPoint {
  return { address, latitude, longitude, instructions };
}

const SEED_RIDERS: SeedRider[] = [
  {
    // Delhi rider. Keeps RDR-1001 so existing history carries over.
    riderCode: 'RDR-1001',
    name: 'Rohan Sharma',
    email: 'rohan.sharma@rider.test',
    phone: '9876501001',
    password: 'Rohan@1234',
    availability: RiderAvailability.ONLINE,
    deliveries: [
      {
        deliveryCode: 'DLV-1001',
        status: DeliveryStatus.ASSIGNED,
        pickup: point('Demo Store, Sector 5', 28.6328, 77.2197, 'Collect from counter 2'),
        dropoff: point('12 Lake View Road', 28.6355, 77.225, 'Ring the bell twice'),
        customer: { name: 'Test Customer A', phone: '9000000011' },
        earningsAmount: 45,
        withOtp: true,
      },
      {
        deliveryCode: 'DLV-1002',
        status: DeliveryStatus.ASSIGNED,
        pickup: point('Sample Pharmacy, Main Market', 28.6301, 77.217),
        dropoff: point('7 Green Park Apartments', 28.628, 77.2225),
        customer: { name: 'Test Customer B', phone: '9000000012' },
        earningsAmount: 60,
        withOtp: true,
      },
      {
        deliveryCode: 'DLV-1003',
        status: DeliveryStatus.ASSIGNED,
        pickup: point('Demo Bakery, Station Road', 28.6342, 77.221),
        dropoff: point('33 Hill Street', 28.637, 77.228, 'Leave with security'),
        customer: { name: 'Test Customer C', phone: '9000000013' },
        earningsAmount: 38,
        withOtp: true,
      },
      {
        deliveryCode: 'DLV-1004',
        status: DeliveryStatus.PICKED_UP,
        pickup: point('Sample Electronics, Mall Road', 28.6295, 77.2155),
        dropoff: point('5 River Side Colony', 28.624, 77.23),
        customer: { name: 'Test Customer D', phone: '9000000014' },
        earningsAmount: 80,
        withOtp: true,
        acceptedHoursAgo: 1,
      },
      {
        deliveryCode: 'DLV-1005',
        status: DeliveryStatus.ASSIGNED,
        pickup: point('Demo Grocery, Block C', 28.6315, 77.2188),
        dropoff: point('21 Sunrise Towers, Flat 902', 28.639, 77.2265),
        customer: { name: 'Test Customer E', phone: '9000000015' },
        earningsAmount: 52,
        withOtp: true,
      },
      {
        deliveryCode: 'DLV-0998',
        status: DeliveryStatus.DELIVERED,
        pickup: point('Sample Books, College Road', 28.627, 77.214),
        dropoff: point('9 Library Lane', 28.6255, 77.2205),
        customer: { name: 'Test Customer F', phone: '9000000016' },
        earningsAmount: 40,
        acceptedHoursAgo: 28,
        completedHoursAgo: 26,
      },
      {
        deliveryCode: 'DLV-0997',
        status: DeliveryStatus.FAILED,
        pickup: point('Demo Florist, Temple Street', 28.636, 77.216),
        dropoff: point('14 Old Fort Road', 28.6405, 77.2215),
        customer: { name: 'Test Customer G', phone: '9000000017' },
        earningsAmount: 0,
        failureReason: 'Customer unavailable (demo)',
        acceptedHoursAgo: 30,
        completedHoursAgo: 29,
      },
      {
        deliveryCode: 'DLV-0996',
        status: DeliveryStatus.DELIVERED,
        pickup: point('Sample Cafe, Ring Road', 28.6335, 77.213),
        dropoff: point('3 Palm Avenue', 28.629, 77.227),
        customer: { name: 'Test Customer H', phone: '9000000018' },
        earningsAmount: 35,
        acceptedHoursAgo: 50,
        completedHoursAgo: 48,
      },
      {
        deliveryCode: 'DLV-0995',
        status: DeliveryStatus.DELIVERED,
        pickup: point('Demo Hardware, Industrial Area', 28.622, 77.212),
        dropoff: point('48 Workshop Street', 28.6205, 77.218),
        customer: { name: 'Test Customer I', phone: '9000000019' },
        earningsAmount: 70,
        acceptedHoursAgo: 72,
        completedHoursAgo: 70,
      },
      {
        deliveryCode: 'DLV-0994',
        status: DeliveryStatus.DELIVERED,
        pickup: point('Sample Stationery, School Road', 28.638, 77.2145),
        dropoff: point('2 Garden Enclave', 28.641, 77.219),
        customer: { name: 'Test Customer J', phone: '9000000020' },
        earningsAmount: 30,
        acceptedHoursAgo: 96,
        completedHoursAgo: 94,
      },
    ],
    earnings: [
      { deliveryCode: 'DLV-0998', status: EarningsStatus.PAID, daysAgo: 1 },
      { deliveryCode: 'DLV-0996', status: EarningsStatus.PAID, daysAgo: 1 },
      { deliveryCode: 'DLV-0995', status: EarningsStatus.APPROVED, daysAgo: 0 },
      { deliveryCode: 'DLV-0994', status: EarningsStatus.APPROVED, daysAgo: 0 },
    ],
  },
  {
    // Bengaluru rider with a different job mix: starts offline, nothing in progress.
    riderCode: 'RDR-1002',
    name: 'Priya Nair',
    email: 'priya.nair@rider.test',
    phone: '9876501002',
    password: 'Priya@5678',
    availability: RiderAvailability.OFFLINE,
    deliveries: [
      {
        deliveryCode: 'DLV-2001',
        status: DeliveryStatus.ASSIGNED,
        pickup: point('Brew & Bite Cafe, 12th Main, Indiranagar', 12.9784, 77.6408, 'Order is on the pickup shelf'),
        dropoff: point('45 Palm Grove Apartments, Koramangala 4th Block', 12.9352, 77.6245, 'Gate 2, call on arrival'),
        customer: { name: 'Test Customer K', phone: '9000000021' },
        earningsAmount: 58,
        withOtp: true,
      },
      {
        deliveryCode: 'DLV-2002',
        status: DeliveryStatus.ASSIGNED,
        pickup: point('GreenLeaf Organics, 80 Feet Road', 12.9719, 77.6412),
        dropoff: point('9 Jasmine Villas, HAL 2nd Stage', 12.9611, 77.6387),
        customer: { name: 'Test Customer L', phone: '9000000022' },
        earningsAmount: 44,
        withOtp: true,
      },
      {
        deliveryCode: 'DLV-2003',
        status: DeliveryStatus.DELIVERED,
        pickup: point('Pixel Point Electronics, CMH Road', 12.9788, 77.6401),
        dropoff: point('22 Lakeside Residency, Domlur', 12.9609, 77.6387),
        customer: { name: 'Test Customer M', phone: '9000000023' },
        earningsAmount: 75,
        acceptedHoursAgo: 30,
        completedHoursAgo: 28,
      },
      {
        deliveryCode: 'DLV-2004',
        status: DeliveryStatus.DELIVERED,
        pickup: point('Daily Dough Bakery, 5th Block', 12.9345, 77.6191),
        dropoff: point('16 Orchard Enclave, Ejipura', 12.9437, 77.6271),
        customer: { name: 'Test Customer N', phone: '9000000024' },
        earningsAmount: 36,
        acceptedHoursAgo: 52,
        completedHoursAgo: 51,
      },
      {
        deliveryCode: 'DLV-2005',
        status: DeliveryStatus.DELIVERED,
        pickup: point('Bookworm Corner, 100 Feet Road', 12.9791, 77.6411),
        dropoff: point('7 Cedar Park, Old Airport Road', 12.9588, 77.6482),
        customer: { name: 'Test Customer O', phone: '9000000025' },
        earningsAmount: 50,
        acceptedHoursAgo: 75,
        completedHoursAgo: 73,
      },
      {
        deliveryCode: 'DLV-2006',
        status: DeliveryStatus.FAILED,
        pickup: point('Petal & Co Florist, Church Street', 12.9753, 77.6054),
        dropoff: point('31 Rosewood Lane, Richmond Town', 12.9631, 77.5986),
        customer: { name: 'Test Customer P', phone: '9000000026' },
        earningsAmount: 0,
        failureReason: 'Wrong address provided (demo)',
        acceptedHoursAgo: 100,
        completedHoursAgo: 99,
      },
    ],
    earnings: [
      { deliveryCode: 'DLV-2005', status: EarningsStatus.PAID, daysAgo: 3 },
      { deliveryCode: 'DLV-2004', status: EarningsStatus.PAID, daysAgo: 2 },
      { deliveryCode: 'DLV-2003', status: EarningsStatus.APPROVED, daysAgo: 1 },
    ],
  },
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Check backend/.env');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  const RiderModel = mongoose.model(Rider.name, RiderSchema);
  // Older builds had a unique index on phone. Phone is optional now, and a
  // second rider without one would clash on it, so drop the old index.
  await RiderModel.collection.dropIndex('phone_1').catch(() => undefined);
  const DeliveryModel = mongoose.model(Delivery.name, DeliverySchema);
  const EarningsModel = mongoose.model(EarningsRecord.name, EarningsRecordSchema);

  const { calendarDateIso } = await import('../common/calendar-date.js');
  const daysAgoIso = (days: number) =>
    calendarDateIso(new Date(Date.now() - days * 24 * 60 * 60 * 1000));

  const now = Date.now();
  const hoursAgo = (hours: number) => new Date(now - hours * 60 * 60 * 1000);
  const otpHash = await bcrypt.hash(DEMO_OTP, 10);
  const resetPasswords = process.env.SEED_RESET_PASSWORDS === 'true';

  for (const seedRider of SEED_RIDERS) {
    const passwordHash = await bcrypt.hash(seedRider.password, 10);

    // Keyed by riderCode so renaming a seeded rider updates it in place
    // (and keeps its delivery/earnings history) instead of creating a copy.
    // By default a re-seed keeps each rider's current password, so a password
    // changed through "Forgot password" survives. SEED_RESET_PASSWORDS=true
    // puts the demo passwords back on every seed.
    const update: Record<string, unknown> = {
      $set: {
        riderCode: seedRider.riderCode,
        name: seedRider.name,
        phone: seedRider.phone,
        email: seedRider.email,
        availability: seedRider.availability,
        verificationStatus: RiderVerificationStatus.VERIFIED,
        ...(resetPasswords ? { passwordHash } : {}),
      },
      // Only a brand-new rider gets the demo password.
      ...(resetPasswords ? {} : { $setOnInsert: { passwordHash } }),
      ...(resetPasswords
        ? {
            // Resetting passwords also clears any half-finished reset.
            $unset: {
              resetCodeHash: 1,
              resetCodeExpiresAt: 1,
              resetCodeAttempts: 1,
              passwordChangedAt: 1,
            },
          }
        : {}),
    };

    const rider = await RiderModel.findOneAndUpdate(
      { riderCode: seedRider.riderCode },
      update,
      { upsert: true, returnDocument: 'after' },
    );

    const riderId = rider._id as Types.ObjectId;
    console.log(`Seeded rider ${rider.riderCode} (${rider.name})`);

    for (const item of seedRider.deliveries) {
      // Always clear prior OTP/proof flags so re-seed does not leave a delivery
      // looking "already verified" after status is reset.
      await DeliveryModel.findOneAndUpdate(
        { deliveryCode: item.deliveryCode },
        {
          $set: {
            deliveryCode: item.deliveryCode,
            riderId,
            status: item.status,
            pickup: item.pickup,
            dropoff: item.dropoff,
            customer: item.customer,
            otpHash: item.withOtp ? otpHash : undefined,
            earningsAmount: item.earningsAmount,
            failureReason: item.failureReason,
            acceptedAt:
              item.acceptedHoursAgo !== undefined
                ? hoursAgo(item.acceptedHoursAgo)
                : undefined,
            completedAt:
              item.completedHoursAgo !== undefined
                ? hoursAgo(item.completedHoursAgo)
                : undefined,
          },
          $unset: {
            otpVerifiedAt: 1,
            proofOfDeliveryUrl: 1,
          },
        },
        { upsert: true, returnDocument: 'after' },
      );
    }
    console.log(`  ${seedRider.deliveries.length} deliveries`);

    let earningsCount = 0;
    for (const plan of seedRider.earnings) {
      const delivery = await DeliveryModel.findOne({
        deliveryCode: plan.deliveryCode,
      }).exec();
      if (!delivery || delivery.status !== DeliveryStatus.DELIVERED) {
        continue;
      }

      await EarningsModel.findOneAndUpdate(
        { deliveryId: delivery._id },
        {
          $set: {
            riderId,
            deliveryId: delivery._id,
            deliveryCode: delivery.deliveryCode,
            amount: delivery.earningsAmount,
            status: plan.status,
            earnedOn: daysAgoIso(plan.daysAgo),
          },
        },
        { upsert: true, returnDocument: 'after' },
      );
      earningsCount += 1;
    }
    console.log(`  ${earningsCount} earnings records`);
  }

  console.log('');
  console.log('Sample riders (fictional test data) - log in with email and password.');
  console.log(
    resetPasswords
      ? '  Passwords were reset to the demo values (SEED_RESET_PASSWORDS=true).'
      : '  Demo passwords apply to riders created by this seed; existing passwords are kept.',
  );
  for (const seedRider of SEED_RIDERS) {
    console.log(`  ${seedRider.name} (${seedRider.riderCode})`);
    console.log(`    email:    ${seedRider.email}`);
    console.log(`    password: ${seedRider.password}`);
  }
  console.log('');
  console.log(`Customer handover OTP for seeded jobs: ${DEMO_OTP}`);
}

seed()
  .then(async () => {
    await mongoose.disconnect();
    console.log('Done.');
  })
  .catch(async (error: unknown) => {
    console.error('Seed failed:', error);
    await mongoose.disconnect().catch(() => undefined);
    process.exitCode = 1;
  });
