import { randomInt } from 'node:crypto';

export const RESET_CODE_TTL_MS = 10 * 60 * 1000;
export const RESET_CODE_MAX_ATTEMPTS = 5;

/** Six digits, zero-padded, from a cryptographically secure source. */
export function generateResetCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

export function resetCodeExpiry(now: Date = new Date()): Date {
  return new Date(now.getTime() + RESET_CODE_TTL_MS);
}

export type ResetCodeState = {
  resetCodeHash?: string | null;
  resetCodeExpiresAt?: Date | null;
  resetCodeAttempts?: number | null;
};

/** A code can only be tried if it exists, has not expired, and attempts remain. */
export function isResetCodeUsable(
  state: ResetCodeState,
  now: Date = new Date(),
): boolean {
  if (!state.resetCodeHash || !state.resetCodeExpiresAt) {
    return false;
  }
  if (state.resetCodeExpiresAt.getTime() <= now.getTime()) {
    return false;
  }
  return (state.resetCodeAttempts ?? 0) < RESET_CODE_MAX_ATTEMPTS;
}

/**
 * A token issued before the last password change must stop working.
 * JWT `iat` is in whole seconds, so compare at second precision.
 */
export function isTokenIssuedBeforePasswordChange(
  tokenIssuedAtSeconds: number | undefined,
  passwordChangedAt: Date | null | undefined,
): boolean {
  if (!passwordChangedAt) {
    return false;
  }
  if (tokenIssuedAtSeconds === undefined) {
    return true;
  }
  return Math.floor(passwordChangedAt.getTime() / 1000) > tokenIssuedAtSeconds;
}
