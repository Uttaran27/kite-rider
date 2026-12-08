import { DeliveryStatus } from '../../types/delivery';

export type DeliveryFilter = 'ALL' | 'AVAILABLE' | 'ACTIVE' | 'HISTORY';

export const DELIVERY_FILTERS: { key: DeliveryFilter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'AVAILABLE', label: 'Available' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'HISTORY', label: 'History' },
];

const ACTIVE_STATUSES: DeliveryStatus[] = [
  'ACCEPTED',
  'ARRIVED_AT_PICKUP',
  'PICKED_UP',
  'ARRIVED_AT_DROPOFF',
];

export function matchesFilter(status: DeliveryStatus, filter: DeliveryFilter): boolean {
  switch (filter) {
    case 'ALL':
      return true;
    case 'AVAILABLE':
      return status === 'ASSIGNED';
    case 'ACTIVE':
      return ACTIVE_STATUSES.includes(status);
    case 'HISTORY':
      return status === 'DELIVERED' || status === 'FAILED';
  }
}
