import { INestApplication, ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { config as loadEnv } from 'dotenv';
import type { Connection } from 'mongoose';
import request from 'supertest';

import { AppModule } from '../src/app.module.js';

loadEnv();

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Kite Rider API (e2e)', () => {
  let app: INestApplication;
  let connection: Connection;
  let accessToken: string;

  // A rider this suite creates for itself, so the tests never depend on
  // seeded accounts or their passwords (riders can change theirs).
  const owner = {
    name: 'E2E Owner',
    email: `owner.${Date.now()}@e2e.test`,
    password: 'OwnerPass1',
  };
  let ownerId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    connection = app.get<Connection>(getConnectionToken());

    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(owner)
      .expect(201);
    const session = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier: owner.email, password: owner.password })
      .expect(201);
    accessToken = session.body.data.accessToken as string;
    ownerId = session.body.data.rider.id as string;

    // Start on duty, as the tests below expect.
    await request(app.getHttpServer())
      .patch('/api/v1/riders/me/availability')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ availability: 'ONLINE' })
      .expect(200);
  });

  afterAll(async () => {
    // Remove the rider and the jobs it was given.
    const rider = await connection
      .collection('riders')
      .findOne({ email: owner.email });
    if (rider) {
      await connection.collection('deliveries').deleteMany({ riderId: rider._id });
      await connection.collection('earnings_records').deleteMany({ riderId: rider._id });
      await connection.collection('riders').deleteOne({ _id: rider._id });
    }
    await app.close();
  });

  const login = (identifier: string, password: string) =>
    request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ identifier, password });

  it('GET /api/v1/health returns mongo connected', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.mongo).toBe('connected');
  });

  it('POST /api/v1/auth/login accepts the e2e rider', async () => {
    const response = await login(owner.email, owner.password).expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data.accessToken).toEqual(expect.any(String));
    expect(response.body.data.rider.id).toBe(ownerId);
    expect(response.body.data.rider.passwordHash).toBeUndefined();
  });

  it('GET /api/v1/deliveries/available requires auth', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/deliveries/available')
      .expect(401);
  });

  it('GET /api/v1/deliveries/available returns a list when authorized', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/deliveries/available')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data.deliveries)).toBe(true);
  });

  it('GET /api/v1/earnings/summary returns totals when authorized', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/earnings/summary')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(typeof response.body.data.todayEarnings).toBe('number');
  });

  it('GET /api/v1/earnings/daily returns one point per day, oldest first', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/earnings/daily?days=7')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const { days, to } = response.body.data as {
      days: { date: string }[];
      to: string;
    };
    expect(days).toHaveLength(7);
    expect(days[6].date).toBe(to);
  });

  it('rejects invalid delivery status transitions', async () => {
    const available = await request(app.getHttpServer())
      .get('/api/v1/deliveries/available')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const delivery = available.body.data.deliveries[0] as
      | { id: string; status: string }
      | undefined;

    if (!delivery) {
      // Seed may have no ASSIGNED rows after manual testing; skip softly.
      return;
    }

    const response = await request(app.getHttpServer())
      .patch(`/api/v1/deliveries/${delivery.id}/status`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ status: 'DELIVERED' })
      .expect(400);

    expect(response.body.message).toMatch(/Invalid status transition/i);
  });

  it('still lists available for alerts while OFFLINE, but blocks accept', async () => {
    const availableWhileOnline = await request(app.getHttpServer())
      .get('/api/v1/deliveries/available')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const deliveryId = (
      availableWhileOnline.body.data.deliveries[0] as { id: string } | undefined
    )?.id;

    await request(app.getHttpServer())
      .patch('/api/v1/riders/me/availability')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ availability: 'OFFLINE' })
      .expect(200);

    const availableOffline = await request(app.getHttpServer())
      .get('/api/v1/deliveries/available')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    // Available stays visible to the API so clients can notify offline riders.
    expect(Array.isArray(availableOffline.body.data.deliveries)).toBe(true);

    if (deliveryId) {
      const acceptOffline = await request(app.getHttpServer())
        .post(`/api/v1/deliveries/${deliveryId}/accept`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(403);

      expect(String(acceptOffline.body.message)).toMatch(/online/i);
    }

    // Restore duty status for the next local seed/demo session.
    await request(app.getHttpServer())
      .patch('/api/v1/riders/me/availability')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ availability: 'ONLINE' })
      .expect(200);
  });

  describe('account lifecycle: sign up, log in, reset password', () => {
    const unique = Date.now();
    const account = {
      name: 'Sam Carter',
      email: `sam.${unique}@e2e.test`,
      password: 'FirstPass1',
    };
    const newPassword = 'SecondPass2';
    let samToken: string;
    let samId: string;

    afterAll(async () => {
      // Remove everything this suite created so reruns stay clean.
      const rider = await connection
        .collection('riders')
        .findOne({ email: account.email });
      if (rider) {
        await connection.collection('deliveries').deleteMany({ riderId: rider._id });
        await connection.collection('riders').deleteOne({ _id: rider._id });
      }
    });

    const requestResetCode = async (identifier = account.email) => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/forgot-password')
        .send({ identifier })
        .expect(201);
      return response.body.data.devResetCode as string | undefined;
    };

    const resetWith = (code: string, password = newPassword) =>
      request(app.getHttpServer())
        .post('/api/v1/auth/reset-password')
        .send({ identifier: account.email, code, newPassword: password });

    it('registers a new rider (offline, unverified, no secrets returned)', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(account)
        .expect(201);

      const rider = response.body.data.rider as Record<string, unknown>;
      samId = rider.id as string;
      expect(rider.riderCode).toMatch(/^RDR-\d+$/);
      expect(rider.name).toBe(account.name);
      expect(rider.email).toBe(account.email);
      expect(rider.phone).toBeUndefined();
      expect(rider.availability).toBe('OFFLINE');
      expect(rider.verificationStatus).toBe('PENDING');
      expect(rider.passwordHash).toBeUndefined();
      expect(response.body.data.accessToken).toBeUndefined();
    });

    it('rejects a duplicate email, whatever the letter case', async () => {
      const sameEmail = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...account, email: account.email.toUpperCase() })
        .expect(409);
      expect(String(sameEmail.body.message)).toMatch(/email/i);
    });

    it('rejects weak passwords and bad input', async () => {
      const base = { ...account, email: `weak.${unique}@e2e.test` };

      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...base, password: 'short1' })
        .expect(400);
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...base, password: 'onlyletters' })
        .expect(400);
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...account, email: `phone.${unique}@e2e.test`, phone: '9876500000' })
        .expect(400);
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...base, email: 'not-an-email' })
        .expect(400);
    });

    it('logs in with email and password, and rejects a wrong password', async () => {
      const byEmail = await login(account.email, account.password).expect(201);
      samToken = byEmail.body.data.accessToken as string;
      expect(byEmail.body.data.rider.id).toBe(samId);

      await login(account.email, 'WrongPass9').expect(401);
    });

    it('does not accept a phone number as a login identifier', async () => {
      await login('9876500000', account.password).expect(400);
    });

    it('gives the new rider starter jobs to work with', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/deliveries/available')
        .set('Authorization', `Bearer ${samToken}`)
        .expect(200);

      expect(response.body.data.deliveries).toHaveLength(3);
    });

    it('keeps one rider from seeing another rider’s jobs', async () => {
      const mine = await request(app.getHttpServer())
        .get('/api/v1/deliveries/available')
        .set('Authorization', `Bearer ${samToken}`)
        .expect(200);
      const myIds = (mine.body.data.deliveries as { id: string }[]).map((d) => d.id);

      const ownerRes = await request(app.getHttpServer())
        .get('/api/v1/deliveries/available')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
      const ownerIds = (ownerRes.body.data.deliveries as { id: string }[]).map((d) => d.id);

      expect(myIds.some((id) => ownerIds.includes(id))).toBe(false);

      if (ownerIds[0]) {
        await request(app.getHttpServer())
          .get(`/api/v1/deliveries/${ownerIds[0]}`)
          .set('Authorization', `Bearer ${samToken}`)
          .expect(403);
      }
    });

    it('forgot-password answers the same for unknown accounts and leaks nothing', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/forgot-password')
        .send({ identifier: `nobody.${unique}@e2e.test` })
        .expect(201);

      expect(response.body.message).toMatch(/if an account exists/i);
      expect(response.body.data.devResetCode).toBeUndefined();
    });

    it('rejects a wrong reset code, then accepts the right one once', async () => {
      const code = await requestResetCode();
      expect(code).toMatch(/^\d{6}$/);

      const wrong = code === '000000' ? '111111' : '000000';
      const rejected = await resetWith(wrong).expect(400);
      expect(rejected.body.message).toMatch(/invalid or expired/i);

      // Token iat has 1s resolution; make sure the reset lands in a later second.
      await sleep(1100);

      await resetWith(code as string).expect(201);

      // The same code cannot be replayed.
      await resetWith(code as string, 'ThirdPass3').expect(400);
    });

    it('after a reset: old password fails, new password works, old session is revoked', async () => {
      await login(account.email, account.password).expect(401);
      const fresh = await login(account.email, newPassword).expect(201);
      const freshToken = fresh.body.data.accessToken as string;

      // Token from before the reset no longer authenticates.
      await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${samToken}`)
        .expect(401);

      await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${freshToken}`)
        .expect(200);
    });

    it('locks a reset code after too many wrong guesses', async () => {
      const code = (await requestResetCode()) as string;
      const wrong = code === '000000' ? '111111' : '000000';

      for (let attempt = 0; attempt < 5; attempt += 1) {
        await resetWith(wrong, 'FourthPass4').expect(400);
      }

      // Even the correct code is refused now.
      await resetWith(code, 'FourthPass4').expect(400);
      await login(account.email, newPassword).expect(201);
    });

    it('rejects a weak new password on reset', async () => {
      const code = (await requestResetCode()) as string;
      await resetWith(code, 'weak').expect(400);
    });
  });
});
