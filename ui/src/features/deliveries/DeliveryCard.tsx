import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { spacing } from '../../theme';
import { Delivery } from '../../types/delivery';
import { DeliveryStatusBadge } from './DeliveryStatusBadge';

type DeliveryCardProps = {
  delivery: Delivery;
  onPress?: () => void;
};

export function DeliveryCard({ delivery, onPress }: DeliveryCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open delivery ${delivery.deliveryCode}`}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      <Card style={styles.card}>
        <View style={styles.row}>
          <AppText variant="heading">{delivery.deliveryCode}</AppText>
          <DeliveryStatusBadge status={delivery.status} />
        </View>

        <View>
          <AppText variant="caption" color="textMuted">
            Pickup
          </AppText>
          <AppText numberOfLines={1}>{delivery.pickup.address}</AppText>
        </View>
        <View>
          <AppText variant="caption" color="textMuted">
            Drop-off
          </AppText>
          <AppText numberOfLines={1}>{delivery.dropoff.address}</AppText>
        </View>

        <View style={styles.row}>
          <AppText variant="caption" color="textSecondary">
            {delivery.customer.name}
          </AppText>
          <AppText variant="heading" color="successStrong">
            ₹{delivery.earningsAmount}
          </AppText>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
