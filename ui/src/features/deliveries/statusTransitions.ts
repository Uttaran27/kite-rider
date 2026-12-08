import { DeliveryStatus } from '../../types/delivery';

/** Legal next status for the happy path. ASSIGNED is accepted via acceptDelivery. */
export const NEXT_STATUS: Partial<Record<DeliveryStatus, DeliveryStatus>> = {
  ACCEPTED: 'ARRIVED_AT_PICKUP',
  ARRIVED_AT_PICKUP: 'PICKED_UP',
  PICKED_UP: 'ARRIVED_AT_DROPOFF',
  ARRIVED_AT_DROPOFF: 'DELIVERED',
};

export const NEXT_STATUS_LABEL: Partial<Record<DeliveryStatus, string>> = {
  ACCEPTED: 'Arrived at pickup',
  ARRIVED_AT_PICKUP: 'Mark picked up',
  PICKED_UP: 'Arrived at drop-off',
  ARRIVED_AT_DROPOFF: 'Mark delivered',
};

export function getNextStatus(status: DeliveryStatus): DeliveryStatus | undefined {
  return NEXT_STATUS[status];
}
