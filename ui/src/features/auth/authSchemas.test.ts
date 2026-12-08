import { describe, expect, it } from 'vitest';

import { forgotPasswordSchema, passwordSchema, registerSchema, resetPasswordSchema } from './authSchemas';

const validRegistration = {
  name: 'Sam Carter',
  email: 'sam.carter@example.com',
  password: 'MyPass2026',
  confirmPassword: 'MyPass2026',
};

describe('passwordSchema', () => {
  it('accepts 8+ characters with a letter and a number', () => {
    expect(passwordSchema.safeParse('MyPass2026').success).toBe(true);
  });

  it('rejects short, letters-only, and digits-only passwords', () => {
    expect(passwordSchema.safeParse('Ab1').success).toBe(false);
    expect(passwordSchema.safeParse('onlyletters').success).toBe(false);
    expect(passwordSchema.safeParse('1234567890').success).toBe(false);
  });

  it('rejects passwords over 72 characters', () => {
    expect(passwordSchema.safeParse(`a1${'x'.repeat(71)}`).success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('accepts a complete, valid sign-up with just name, email and password', () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  it('does not ask for a phone number', () => {
    const result = registerSchema.safeParse({ ...validRegistration, phone: '9876543210' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty('phone');
    }
  });

  it('rejects a bad email and a short name', () => {
    expect(registerSchema.safeParse({ ...validRegistration, email: 'nope' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...validRegistration, name: 'S' }).success).toBe(false);
  });

  it('reports a mismatch on the confirm field', () => {
    const result = registerSchema.safeParse({ ...validRegistration, confirmPassword: 'Different1' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['confirmPassword']);
    }
  });
});

describe('forgotPasswordSchema', () => {
  it('accepts an email and rejects a phone number or empty input', () => {
    expect(forgotPasswordSchema.safeParse({ identifier: 'sam@example.com' }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ identifier: '9876543210' }).success).toBe(false);
    expect(forgotPasswordSchema.safeParse({ identifier: 'sam' }).success).toBe(false);
    expect(forgotPasswordSchema.safeParse({ identifier: '' }).success).toBe(false);
  });
});

describe('resetPasswordSchema', () => {
  const valid = { code: '482913', newPassword: 'SecondPass2', confirmPassword: 'SecondPass2' };

  it('accepts a 6-digit code with a strong, matching password', () => {
    expect(resetPasswordSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a code that is not exactly 6 digits', () => {
    expect(resetPasswordSchema.safeParse({ ...valid, code: '12345' }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ ...valid, code: '12345a' }).success).toBe(false);
  });

  it('rejects a weak or mismatched new password', () => {
    expect(resetPasswordSchema.safeParse({ ...valid, newPassword: 'weak', confirmPassword: 'weak' }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ ...valid, confirmPassword: 'Other1234' }).success).toBe(false);
  });
});
