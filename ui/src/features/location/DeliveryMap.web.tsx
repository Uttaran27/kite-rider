import { StyleSheet, View } from 'react-native';

import { AppText } from '../../components/AppText';
import { colors, radius, spacing } from '../../theme';
import { DeliveryMapProps, hasCoords } from './mapTypes';

export function DeliveryMap({ pickup, dropoff, rider }: DeliveryMapProps) {
  const points = [pickup, dropoff, rider].filter(hasCoords);

  if (points.length === 0) {
    return (
      <View style={styles.fallback}>
        <AppText color="textMuted">No map coordinates for this delivery yet.</AppText>
      </View>
    );
  }

  const center = rider ?? pickup ?? dropoff!;
  const markerParams = points
    .map((point) => `marker=${point.latitude}%2C${point.longitude}`)
    .join('&');
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${
    center.longitude - 0.02
  }%2C${center.latitude - 0.015}%2C${center.longitude + 0.02}%2C${
    center.latitude + 0.015
  }&layer=mapnik&${markerParams}`;

  return (
    <View style={styles.mapShell}>
      <iframe
        title="Delivery map"
        src={src}
        style={{ border: 'none', width: '100%', height: 180 }}
      />
      <View style={styles.legend}>
        {pickup ? <AppText variant="caption">Pickup: {pickup.title}</AppText> : null}
        {dropoff ? <AppText variant="caption">Drop-off: {dropoff.title}</AppText> : null}
        {rider ? <AppText variant="caption">You: live GPS</AppText> : null}
        <AppText variant="caption" color="textMuted">
          Web preview uses OpenStreetMap. Native builds use the device map.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mapShell: {
    height: 260,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
  },
  legend: {
    padding: spacing.sm,
    gap: 2,
    backgroundColor: colors.surface,
  },
  fallback: {
    minHeight: 120,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
});
