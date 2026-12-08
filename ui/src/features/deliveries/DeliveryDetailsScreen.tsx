import { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';

import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { TextField } from '../../components/TextField';
import { RootStackParamList } from '../../navigation/types';
import { resolveMediaUrl } from '../../services/api/config';
import { colors, spacing } from '../../theme';
import { useAuth } from '../auth/AuthContext';
import { DeliveryMap } from '../location/DeliveryMap';
import { useActiveDeliveryTracking } from '../location/useActiveDeliveryTracking';
import { useDeliveries } from './DeliveriesContext';
import { DeliveryStatusBadge } from './DeliveryStatusBadge';
import { NEXT_STATUS_LABEL } from './statusTransitions';

type Props = NativeStackScreenProps<RootStackParamList, 'DeliveryDetails'>;

function DetailBlock({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <View style={styles.block}>
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
      {hint ? (
        <AppText variant="caption" color="textSecondary">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

export function DeliveryDetailsScreen({ route, navigation }: Props) {
  const { deliveryId } = route.params;
  const { rider } = useAuth();
  const {
    getDelivery,
    acceptDelivery,
    rejectDelivery,
    advanceStatus,
    verifyOtp,
    uploadProof,
  } = useDeliveries();
  const delivery = getDelivery(deliveryId);
  const isOnline = rider?.availability === 'ONLINE';

  const tracking = useActiveDeliveryTracking(delivery?.id, delivery?.status);

  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [otp, setOtp] = useState('');

  if (!delivery) {
    return (
      <View style={styles.missing}>
        <AppText color="textMuted">This delivery is no longer available.</AppText>
        <Button title="Go back" variant="secondary" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const isAssigned = delivery.status === 'ASSIGNED';
  const nextLabel = NEXT_STATUS_LABEL[delivery.status];
  const isTerminal = delivery.status === 'DELIVERED' || delivery.status === 'FAILED';
  const needsOtp =
    delivery.status === 'ARRIVED_AT_DROPOFF' && Boolean(delivery.requiresOtp);
  const canUploadProof =
    delivery.status === 'ARRIVED_AT_DROPOFF' || delivery.status === 'DELIVERED';
  const canMarkDelivered =
    delivery.status === 'ARRIVED_AT_DROPOFF' &&
    (!delivery.requiresOtp || delivery.otpVerified) &&
    !delivery.requiresProof;

  const proofUrl = resolveMediaUrl(delivery.proofOfDeliveryUrl);

  const pickupPoint =
    delivery.pickup.latitude != null && delivery.pickup.longitude != null
      ? {
          latitude: delivery.pickup.latitude,
          longitude: delivery.pickup.longitude,
          title: 'Pickup',
          description: delivery.pickup.address,
        }
      : null;
  const dropoffPoint =
    delivery.dropoff.latitude != null && delivery.dropoff.longitude != null
      ? {
          latitude: delivery.dropoff.latitude,
          longitude: delivery.dropoff.longitude,
          title: 'Drop-off',
          description: delivery.dropoff.address,
        }
      : null;
  const riderPoint = tracking.coords
    ? {
        ...tracking.coords,
        title: 'You',
        description: 'Current location',
      }
    : null;

  async function run(action: () => Promise<void>) {
    setActionError(null);
    setBusy(true);
    try {
      await action();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  }

  async function pickAndUploadProof(fromCamera: boolean) {
    if (!delivery) {
      return;
    }

    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setActionError(
        fromCamera
          ? 'Camera permission denied. You can retry from the photo library.'
          : 'Photo library permission denied.',
      );
      return;
    }

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.7,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.7,
        });

    if (result.canceled || !result.assets[0]) {
      return;
    }

    const asset = result.assets[0];
    await run(() =>
      uploadProof(delivery.id, {
        uri: asset.uri,
        mimeType: asset.mimeType,
        fileName: asset.fileName,
      }),
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <View style={styles.headerRow}>
          <AppText variant="title">{delivery.deliveryCode}</AppText>
          <DeliveryStatusBadge status={delivery.status} />
        </View>
        <AppText variant="heading" color="successStrong">
          ₹{delivery.earningsAmount}
        </AppText>
      </Card>

      <Card style={styles.card}>
        <AppText variant="heading">Map</AppText>
        <DeliveryMap pickup={pickupPoint} dropoff={dropoffPoint} rider={riderPoint} />
        {tracking.error ? (
          <AppText variant="caption" color="dangerStrong">
            {tracking.error}
          </AppText>
        ) : null}
        {!isAssigned && !isTerminal ? (
          <AppText variant="caption" color="textMuted">
            Foreground GPS updates while this delivery is active. Tracking stops when it
            finishes.
          </AppText>
        ) : null}
      </Card>

      <Card style={styles.card}>
        <DetailBlock
          label="Pickup"
          value={delivery.pickup.address}
          hint={delivery.pickup.instructions}
        />
        <DetailBlock
          label="Drop-off"
          value={delivery.dropoff.address}
          hint={delivery.dropoff.instructions}
        />
      </Card>

      <Card style={styles.card}>
        <DetailBlock label="Customer" value={delivery.customer.name} />
        {delivery.customer.phone ? (
          <DetailBlock label="Phone" value={delivery.customer.phone} />
        ) : null}
      </Card>

      {needsOtp ? (
        <Card style={styles.card}>
          <AppText variant="bodyStrong">Customer OTP</AppText>
          <AppText variant="caption" color="textMuted">
            Demo OTP is 1234. Verify before marking delivered.
          </AppText>
          <TextField
            label="OTP"
            placeholder="4-digit code"
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            autoCapitalize="none"
          />
          <Button
            title="Verify OTP"
            loading={busy}
            onPress={() => void run(() => verifyOtp(delivery.id, otp.trim()))}
          />
        </Card>
      ) : null}

      {delivery.otpVerified && delivery.status === 'ARRIVED_AT_DROPOFF' ? (
        <AppText variant="caption" color="successStrong" style={styles.note}>
          OTP verified.
        </AppText>
      ) : null}

      {canUploadProof ? (
        <Card style={styles.card}>
          <AppText variant="bodyStrong">Proof of delivery</AppText>
          <AppText variant="caption" color="textMuted">
            JPEG/PNG/WebP up to 5MB. Required before Mark delivered.
          </AppText>
          {proofUrl ? (
            <Image
              source={{ uri: proofUrl }}
              style={styles.proofImage}
              accessibilityLabel="Uploaded proof of delivery"
            />
          ) : null}
          <Button
            title={proofUrl ? 'Replace photo' : 'Choose from gallery'}
            variant="secondary"
            loading={busy}
            onPress={() => void pickAndUploadProof(false)}
          />
          <Button
            title="Take photo"
            variant="secondary"
            loading={busy}
            onPress={() => void pickAndUploadProof(true)}
          />
        </Card>
      ) : null}

      {actionError ? (
        <View style={styles.errorBox} accessibilityLiveRegion="polite">
          <AppText color="dangerStrong">{actionError}</AppText>
        </View>
      ) : null}

      {isAssigned ? (
        <View style={styles.actions}>
          {!isOnline ? (
            <AppText variant="caption" color="dangerStrong">
              Go online from Home before accepting this delivery.
            </AppText>
          ) : null}
          <Button
            title="Accept delivery"
            variant="success"
            loading={busy}
            disabled={!isOnline}
            onPress={() => void run(() => acceptDelivery(delivery.id))}
          />
          <Button
            title="Reject"
            variant="secondary"
            loading={busy}
            onPress={() =>
              void run(async () => {
                await rejectDelivery(delivery.id);
                navigation.goBack();
              })
            }
          />
        </View>
      ) : null}

      {nextLabel && delivery.status !== 'ARRIVED_AT_DROPOFF' ? (
        <Button
          title={nextLabel}
          loading={busy}
          onPress={() => void run(() => advanceStatus(delivery.id))}
        />
      ) : null}

      {canMarkDelivered ? (
        <Button
          title="Mark delivered"
          loading={busy}
          onPress={() => void run(() => advanceStatus(delivery.id))}
        />
      ) : null}

      {delivery.status === 'ARRIVED_AT_DROPOFF' &&
      (!delivery.otpVerified || delivery.requiresProof) ? (
        <AppText variant="caption" color="textMuted" style={styles.note}>
          Complete OTP and proof upload before marking delivered.
        </AppText>
      ) : null}

      {isTerminal ? (
        <AppText variant="caption" color="textMuted" style={styles.note}>
          This delivery is finished. No further actions are available.
        </AppText>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  block: {
    gap: spacing.xs,
  },
  actions: {
    gap: spacing.sm,
  },
  note: {
    textAlign: 'center',
  },
  errorBox: {
    backgroundColor: colors.dangerSoft,
    padding: spacing.md,
    borderRadius: 8,
  },
  proofImage: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
  },
  missing: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    justifyContent: 'center',
    gap: spacing.lg,
  },
});
