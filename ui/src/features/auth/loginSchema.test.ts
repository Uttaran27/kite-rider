import { describe, expect, it } from 'vitest';

import { loginSchema } from './loginSchema';

describe('loginSchema', () => {
  it('accepts an email with a password of 8+ characters', () => {
    expect(
      loginSchema.safeParse({ identifier: 'rohan.sharma@rider.test', password: 'Rohan@1234' })
        .success,
    ).toBe(true);
  });

  it('trims surrounding spaces from the email', () => {
    const result = loginSchema.safeParse({
      identifier: '  rohan.sharma@rider.test ',
      password: 'Rohan@1234',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.identifier).toBe('rohan.sharma@rider.test');
    }
  });

  it('rejects a phone number, since only email logins exist', () => {
    expect(loginSchema.safeParse({ identifier: '9876501001', password: 'Rohan@1234' }).success).toBe(
      false,
    );
  });

  it('rejects a short password', () => {
    expect(
      loginSchema.safeParse({ identifier: 'rohan.sharma@rider.test', password: 'short' }).success,
    ).toBe(false);
  });
});
