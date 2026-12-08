import { DeliveryStatus } from './schemas/delivery.schema.js';
import { NEXT_STATUS } from './delivery-transitions.js';

export function isValidStatusTransition(
  from: DeliveryStatus,
  to: DeliveryStatus,
): boolean {
  return NEXT_STATUS[from] === to;
}

export type DeliveryCompletionGate = {
  otpHash?: string | null;
  otpVerifiedAt?: Date | null;
  proofOfDeliveryUrl?: string | null;
};

/**
 * Returns a human-readable block reason, or null if DELIVERED is allowed.
 */
export function getDeliveredBlockReason(
  delivery: DeliveryCompletionGate,
): string | null {
  if (delivery.otpHash && !delivery.otpVerifiedAt) {
    return 'Verify the customer OTP before marking delivered.';
  }
  if (!delivery.proofOfDeliveryUrl) {
    return 'Upload proof of delivery before marking delivered.';
  }
  return null;
}

export function isOtpRequired(delivery: {
  otpHash?: string | null;
  otpVerifiedAt?: Date | null;
}): boolean {
  return Boolean(delivery.otpHash) && !delivery.otpVerifiedAt;
}
