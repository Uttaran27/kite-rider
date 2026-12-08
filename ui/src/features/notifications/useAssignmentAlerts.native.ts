import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';

import { navigateToDelivery } from '../../navigation/navigationRef';
import { Delivery } from '../../types/delivery';
import {
  ensureNotificationPermission,
  notifyNewAssignment,
} from './assignmentNotifications';

/**
 * When available assignments appear after the first load, show a local notification
 * and deep-link taps to DeliveryDetails.
 */
export function useAssignmentAlerts(deliveries: Delivery[], enabled: boolean) {
  const knownAvailableIds = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    void ensureNotificationPermission();
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const available = deliveries.filter((delivery) => delivery.status === 'ASSIGNED');
    const currentIds = new Set(available.map((delivery) => delivery.id));

    if (knownAvailableIds.current === null) {
      knownAvailableIds.current = currentIds;
      return;
    }

    for (const delivery of available) {
      if (!knownAvailableIds.current.has(delivery.id)) {
        void notifyNewAssignment({
          deliveryId: delivery.id,
          deliveryCode: delivery.deliveryCode,
        });
      }
    }

    knownAvailableIds.current = currentIds;
  }, [deliveries, enabled]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const deliveryId = response.notification.request.content.data?.deliveryId;
      if (typeof deliveryId === 'string') {
        navigateToDelivery(deliveryId);
      }
    });
    return () => sub.remove();
  }, []);
}
