import { StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';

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

  return (
    <View style={styles.mapShell}>
      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={{
          latitude: center.latitude,
          longitude: center.longitude,
          latitudeDelta: 0.04,
          longitudeDelta: 0.04,
        }}
      >
        {hasCoords(pickup) ? (
          <Marker
            coordinate={{ latitude: pickup.latitude, longitude: pickup.longitude }}
            title={pickup.title}
            description={pickup.description}
            pinColor="#2563eb"
          />
        ) : null}
        {hasCoords(dropoff) ? (
          <Marker
            coordinate={{ latitude: dropoff.latitude, longitude: dropoff.longitude }}
            title={dropoff.title}
            description={dropoff.description}
            pinColor="#16a34a"
          />
        ) : null}
        {hasCoords(rider) ? (
          <Marker
            coordinate={{ latitude: rider.latitude, longitude: rider.longitude }}
            title={rider.title}
            description={rider.description}
            pinColor="#dc2626"
          />
        ) : null}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  mapShell: {
    height: 220,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
  },
  map: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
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
