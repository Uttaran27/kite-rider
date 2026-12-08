import { createNavigationContainerRef } from '@react-navigation/native';

import { RootStackParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function navigateToDelivery(deliveryId: string) {
  if (!navigationRef.isReady()) {
    return;
  }
  navigationRef.navigate('DeliveryDetails', { deliveryId });
}
