import { DeliveryStatus } from './schemas/delivery.schema.js';

/** Happy-path next status. ASSIGNED → ACCEPTED happens via POST accept. */
export const NEXT_STATUS: Partial<Record<DeliveryStatus, DeliveryStatus>> = {
  [DeliveryStatus.ACCEPTED]: DeliveryStatus.ARRIVED_AT_PICKUP,
  [DeliveryStatus.ARRIVED_AT_PICKUP]: DeliveryStatus.PICKED_UP,
  [DeliveryStatus.PICKED_UP]: DeliveryStatus.ARRIVED_AT_DROPOFF,
  [DeliveryStatus.ARRIVED_AT_DROPOFF]: DeliveryStatus.DELIVERED,
};

export const ACTIVE_STATUSES: DeliveryStatus[] = [
  DeliveryStatus.ACCEPTED,
  DeliveryStatus.ARRIVED_AT_PICKUP,
  DeliveryStatus.PICKED_UP,
  DeliveryStatus.ARRIVED_AT_DROPOFF,
];

export const HISTORY_STATUSES: DeliveryStatus[] = [
  DeliveryStatus.DELIVERED,
  DeliveryStatus.FAILED,
];
