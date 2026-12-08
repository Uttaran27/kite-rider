import { RiderAvailability } from './schemas/rider.schema.js';

/** Accepting new work requires ONLINE. List/alerts may still surface ASSIGNED while offline. */
export function canReceiveNewAssignments(
  availability: RiderAvailability | string,
): boolean {
  return availability === RiderAvailability.ONLINE;
}

export const OFFLINE_NO_NEW_WORK_MESSAGE =
  'Go online before accepting new deliveries.';
