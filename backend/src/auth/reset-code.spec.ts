import { describe, expect, it } from 'vitest';

import {
  generateResetCode,
  isResetCodeUsable,
  isTokenIssuedBeforePasswordChange,
  RESET_CODE_MAX_ATTEMPTS,
  RESET_CODE_TTL_MS,
  resetCodeExpiry,
} from './reset-code.js';
import { normalizeEmail } from '../riders/identifier.js';

describe('email normalisation', () => {
  it('lowercases and trims emails', () => {
    expect(normalizeEmail('  Sam@Example.COM ')).toBe('sam@example.com');
  });
});

describe('reset code', () => {
  it('generates a 6 digit numeric code', () => {
    for (let i = 0; i < 50; i += 1) {
      expect(generateResetCode()).toMatch(/^\d{6}$/);
    }
  });

  it('expires after the TTL', () => {
    const now = new Date('2026-01-01T10:00:00Z');
    expect(resetCodeExpiry(now).getTime() - now.getTime()).toBe(RESET_CODE_TTL_MS);
  });

  it('is usable only when present, unexpired and under the attempt limit', () => {
    const now = new Date('2026-01-01T10:00:00Z');
    const future = new Date(now.getTime() + 60_000);
    const past = new Date(now.getTime() - 1);

    expect(isResetCodeUsable({}, now)).toBe(false);
    expect(
      isResetCodeUsable(
        { resetCodeHash: 'h', resetCodeExpiresAt: future, resetCodeAttempts: 0 },
        now,
      ),
    ).toBe(true);
    expect(
      isResetCodeUsable(
        { resetCodeHash: 'h', resetCodeExpiresAt: past, resetCodeAttempts: 0 },
        now,
      ),
    ).toBe(false);
    expect(
      isResetCodeUsable(
        {
          resetCodeHash: 'h',
          resetCodeExpiresAt: future,
          resetCodeAttempts: RESET_CODE_MAX_ATTEMPTS,
        },
        now,
      ),
    ).toBe(false);
  });
});

describe('token invalidation after password change', () => {
  const changedAt = new Date('2026-01-01T10:00:30.500Z');
  const changedAtSeconds = Math.floor(changedAt.getTime() / 1000);

  it('rejects tokens issued before the change', () => {
    expect(isTokenIssuedBeforePasswordChange(changedAtSeconds - 5, changedAt)).toBe(true);
  });

  it('accepts tokens issued at or after the change', () => {
    expect(isTokenIssuedBeforePasswordChange(changedAtSeconds, changedAt)).toBe(false);
    expect(isTokenIssuedBeforePasswordChange(changedAtSeconds + 5, changedAt)).toBe(false);
  });

  it('does not reject anything when the password was never changed', () => {
    expect(isTokenIssuedBeforePasswordChange(1, undefined)).toBe(false);
  });
});
