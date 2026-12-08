import { describe, expect, it } from 'vitest';

import {
  canReceiveNewAssignments,
  OFFLINE_NO_NEW_WORK_MESSAGE,
} from './availability-rules.js';
import { RiderAvailability } from './schemas/rider.schema.js';

describe('availability rules', () => {
  it('allows new assignments only when ONLINE', () => {
    expect(canReceiveNewAssignments(RiderAvailability.ONLINE)).toBe(true);
    expect(canReceiveNewAssignments(RiderAvailability.OFFLINE)).toBe(false);
  });

  it('exposes a clear offline accept message', () => {
    expect(OFFLINE_NO_NEW_WORK_MESSAGE).toMatch(/online/i);
  });
});
