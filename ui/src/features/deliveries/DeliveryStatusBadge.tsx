import { Badge, BadgeTone } from '../../components/Badge';
import { DeliveryStatus } from '../../types/delivery';

const STATUS_BADGE: Record<DeliveryStatus, { label: string; tone: BadgeTone }> = {
  ASSIGNED: { label: 'Available', tone: 'info' },
  ACCEPTED: { label: 'Accepted', tone: 'warning' },
  ARRIVED_AT_PICKUP: { label: 'At pickup', tone: 'warning' },
  PICKED_UP: { label: 'Picked up', tone: 'warning' },
  ARRIVED_AT_DROPOFF: { label: 'At drop-off', tone: 'warning' },
  DELIVERED: { label: 'Delivered', tone: 'success' },
  FAILED: { label: 'Failed', tone: 'danger' },
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  const { label, tone } = STATUS_BADGE[status];
  return <Badge label={label} tone={tone} />;
}
