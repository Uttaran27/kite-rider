import { describe, expect, it } from 'vitest';

import { getNextStatus, NEXT_STATUS } from './statusTransitions';

describe('statusTransitions (UI)', () => {
  it('matches the backend happy path', () => {
    expect(getNextStatus('ACCEPTED')).toBe('ARRIVED_AT_PICKUP');
    expect(getNextStatus('ARRIVED_AT_PICKUP')).toBe('PICKED_UP');
    expect(getNextStatus('PICKED_UP')).toBe('ARRIVED_AT_DROPOFF');
    expect(getNextStatus('ARRIVED_AT_DROPOFF')).toBe('DELIVERED');
  });

  it('has no next status for ASSIGNED or terminal states', () => {
    expect(NEXT_STATUS.ASSIGNED).toBeUndefined();
    expect(getNextStatus('DELIVERED')).toBeUndefined();
    expect(getNextStatus('FAILED')).toBeUndefined();
  });
});
