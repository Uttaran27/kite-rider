import { describe, expect, it } from 'vitest';

import { NEXT_STATUS } from './delivery-transitions.js';
import {
  getDeliveredBlockReason,
  isOtpRequired,
  isValidStatusTransition,
} from './delivery-rules.js';
import { DeliveryStatus } from './schemas/delivery.schema.js';

describe('delivery status transitions', () => {
  it('allows the happy-path chain', () => {
    expect(
      isValidStatusTransition(
        DeliveryStatus.ACCEPTED,
        DeliveryStatus.ARRIVED_AT_PICKUP,
      ),
    ).toBe(true);
    expect(
      isValidStatusTransition(
        DeliveryStatus.ARRIVED_AT_PICKUP,
        DeliveryStatus.PICKED_UP,
      ),
    ).toBe(true);
    expect(
      isValidStatusTransition(
        DeliveryStatus.PICKED_UP,
        DeliveryStatus.ARRIVED_AT_DROPOFF,
      ),
    ).toBe(true);
    expect(
      isValidStatusTransition(
        DeliveryStatus.ARRIVED_AT_DROPOFF,
        DeliveryStatus.DELIVERED,
      ),
    ).toBe(true);
  });

  it('rejects skipping or going backwards', () => {
    expect(
      isValidStatusTransition(
        DeliveryStatus.ACCEPTED,
        DeliveryStatus.PICKED_UP,
      ),
    ).toBe(false);
    expect(
      isValidStatusTransition(
        DeliveryStatus.DELIVERED,
        DeliveryStatus.ARRIVED_AT_PICKUP,
      ),
    ).toBe(false);
    expect(
      isValidStatusTransition(
        DeliveryStatus.ARRIVED_AT_DROPOFF,
        DeliveryStatus.ARRIVED_AT_DROPOFF,
      ),
    ).toBe(false);
  });

  it('does not define a next status for ASSIGNED (use accept)', () => {
    expect(NEXT_STATUS[DeliveryStatus.ASSIGNED]).toBeUndefined();
  });
});

describe('OTP and proof gates for DELIVERED', () => {
  it('blocks when OTP hash exists but is not verified', () => {
    expect(
      getDeliveredBlockReason({
        otpHash: 'hash',
        otpVerifiedAt: null,
        proofOfDeliveryUrl: '/uploads/a.jpg',
      }),
    ).toMatch(/OTP/i);
  });

  it('blocks when proof is missing', () => {
    expect(
      getDeliveredBlockReason({
        otpHash: 'hash',
        otpVerifiedAt: new Date(),
        proofOfDeliveryUrl: null,
      }),
    ).toMatch(/proof/i);
  });

  it('allows when OTP verified (or not required) and proof exists', () => {
    expect(
      getDeliveredBlockReason({
        otpHash: 'hash',
        otpVerifiedAt: new Date(),
        proofOfDeliveryUrl: '/uploads/a.jpg',
      }),
    ).toBeNull();

    expect(
      getDeliveredBlockReason({
        otpHash: null,
        otpVerifiedAt: null,
        proofOfDeliveryUrl: '/uploads/a.jpg',
      }),
    ).toBeNull();
  });

  it('detects when OTP input is still required', () => {
    expect(isOtpRequired({ otpHash: 'x', otpVerifiedAt: null })).toBe(true);
    expect(isOtpRequired({ otpHash: 'x', otpVerifiedAt: new Date() })).toBe(
      false,
    );
    expect(isOtpRequired({ otpHash: null, otpVerifiedAt: null })).toBe(false);
  });
});
