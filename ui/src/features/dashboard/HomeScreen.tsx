import { useCallback, useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '../../components/AppText';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { StatBox } from '../../components/StatBox';
import { useOnlineTimer } from '../../hooks/useOnlineTimer';
import { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { colors, spacing } from '../../theme';
import { formatDuration } from '../../utils/formatDuration';
import { useAuth } from '../auth/AuthContext';
import { useDeliveries } from '../deliveries/DeliveriesContext';
import { matchesFilter } from '../deliveries/deliveryFilters';
import { DeliveryStatusBadge } from '../deliveries/DeliveryStatusBadge';
import {
  EarningsSummary,
  fetchEarningsSummary,
} from '../earnings/earningsApi';
import { formatRupee } from '../earnings/earningsSummary';

type HomeScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function HomeScreen({ navigation }: HomeScreenProps) {
  const { rider, isSignedIn, setAvailability } = useAuth();
  const { deliveries } = useDeliveries();
  const [busyAvailability, setBusyAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [summary, setSummary] = useState<EarningsSummary | null>(null);

  const availability = rider?.availability ?? 'OFFLINE';
  const isOnline = availability === 'ONLINE';
  const onlineSeconds = useOnlineTimer(isOnline);

  const availableCount = deliveries.filter((delivery) =>
    matchesFilter(delivery.status, 'AVAILABLE'),
  ).length;
  const activeDelivery = deliveries.find((delivery) =>
    matchesFilter(delivery.status, 'ACTIVE'),
  );

  const loadSummary = useCallback(async () => {
    if (!isSignedIn) {
      setSummary(null);
      return;
    }
    try {
      setSummary(await fetchEarningsSummary());
    } catch {
      setSummary(null);
    }
  }, [isSignedIn]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary, deliveries]);

  useFocusEffect(
    useCallback(() => {
      void loadSummary();
    }, [loadSummary]),
  );

  async function toggleAvailability() {
    setAvailabilityError(null);
    setBusyAvailability(true);
    try {
      await setAvailability(isOnline ? 'OFFLINE' : 'ONLINE');
    } catch (error) {
      setAvailabilityError(
        error instanceof Error ? error.message : 'Could not update availability.',
      );
    } finally {
      setBusyAvailability(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <AppText variant="title">Hello, {rider?.name ?? 'Rider'}</AppText>

      <Card style={styles.card}>
        <View style={styles.profileRow}>
          <Image
            source={require('../../../assets/icon.png')}
            style={styles.avatar}
            accessibilityLabel="Rider profile picture"
          />
          <View style={styles.profileText}>
            <AppText variant="heading">{rider?.name ?? 'Rider'}</AppText>
            <AppText variant="caption" color="textMuted">
              Rider ID: {rider?.riderCode ?? '—'}
            </AppText>
          </View>
          <Badge
            label={isOnline ? 'LIVE' : 'OFFLINE'}
            tone={isOnline ? 'danger' : 'neutral'}
            live={isOnline}
          />
        </View>

        <View style={styles.statsRow}>
          <StatBox
            value={String(summary?.todayCompletedCount ?? 0)}
            label="Deliveries today"
          />
          <StatBox
            value={formatRupee(summary?.todayEarnings ?? 0)}
            label="Earnings today"
          />
        </View>
        <View style={styles.statsRow}>
          <StatBox
            value={formatRupee(summary?.openAmount ?? 0)}
            label={`Pending · ${summary?.openCount ?? 0} left`}
          />
          <StatBox
            value={formatRupee(summary?.lifetimeTotal ?? 0)}
            label="Total earned"
          />
        </View>

        {isOnline ? (
          <AppText variant="caption" color="textMuted">
            Live · on duty for {formatDuration(onlineSeconds)}. Deliveries shows everything
            (available, active, history). New jobs also ping notifications.
          </AppText>
        ) : (
          <AppText variant="caption" color="textMuted">
            Offline · Deliveries shows past history only. Upcoming work alerts you with a
            notification — go online to accept. Earnings still work.
          </AppText>
        )}
      </Card>

      {isOnline && activeDelivery ? (
        <Card style={styles.activeCard}>
          <View style={styles.activeHeader}>
            <AppText variant="heading">Active delivery</AppText>
            <DeliveryStatusBadge status={activeDelivery.status} />
          </View>
          <AppText variant="bodyStrong">{activeDelivery.deliveryCode}</AppText>
          <AppText color="textSecondary" numberOfLines={1}>
            {activeDelivery.dropoff.address}
          </AppText>
          <Button
            title="Open active delivery"
            onPress={() =>
              navigation.navigate('DeliveryDetails', { deliveryId: activeDelivery.id })
            }
          />
        </Card>
      ) : isOnline ? (
        <Card style={styles.activeCard}>
          <AppText variant="heading">No active delivery</AppText>
          <AppText variant="caption" color="textMuted">
            {availableCount > 0
              ? `${availableCount} available assignment${availableCount === 1 ? '' : 's'} waiting.`
              : 'No available assignments right now.'}
          </AppText>
        </Card>
      ) : (
        <Card style={styles.activeCard}>
          <AppText variant="heading">Past history mode</AppText>
          <AppText variant="caption" color="textMuted">
            Review completed jobs under Deliveries. Watch for assignment notifications, then
            go online to take new work.
          </AppText>
          <Button
            title="View past deliveries"
            variant="secondary"
            onPress={() => navigation.navigate('Deliveries')}
          />
        </Card>
      )}

      {availabilityError ? (
        <AppText color="dangerStrong">{availabilityError}</AppText>
      ) : null}

      <Button
        title={isOnline ? 'Go offline' : 'Go online'}
        variant={isOnline ? 'danger' : 'success'}
        loading={busyAvailability}
        onPress={() => void toggleAvailability()}
      />
      <Button
        title="View deliveries"
        variant="secondary"
        onPress={() => navigation.navigate('Deliveries')}
      />
      <Button
        title="View earnings"
        variant="secondary"
        onPress={() => navigation.navigate('Earnings')}
      />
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
    gap: spacing.lg,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  profileText: {
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  activeCard: {
    gap: spacing.sm,
  },
  activeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
