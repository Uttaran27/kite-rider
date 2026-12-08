import { useEffect, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '../../components/AppText';
import { DutyModeBanner } from '../../components/DutyModeBanner';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { FilterChip } from '../../components/FilterChip';
import { LoadingState } from '../../components/LoadingState';
import { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { colors, spacing } from '../../theme';
import { useDeliveries } from './DeliveriesContext';
import { DeliveryCard } from './DeliveryCard';
import {
  DELIVERY_FILTERS,
  DeliveryFilter,
  matchesFilter,
} from './deliveryFilters';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Deliveries'>,
  NativeStackScreenProps<RootStackParamList>
>;

function ListSeparator() {
  return <View style={styles.separator} />;
}

export function DeliveriesScreen({ navigation }: Props) {
  const { deliveries, isLoading, error, refresh, isOnline } = useDeliveries();
  const [filter, setFilter] = useState<DeliveryFilter>(isOnline ? 'ALL' : 'HISTORY');
  const [refreshing, setRefreshing] = useState(false);

  // Online: all filters. Offline: history only.
  const visibleFilters = useMemo(
    () =>
      isOnline
        ? DELIVERY_FILTERS
        : DELIVERY_FILTERS.filter((option) => option.key === 'HISTORY'),
    [isOnline],
  );

  useEffect(() => {
    setFilter(isOnline ? 'ALL' : 'HISTORY');
  }, [isOnline]);

  const visibleDeliveries = deliveries.filter((delivery) =>
    matchesFilter(delivery.status, filter),
  );

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  }

  if (isLoading && deliveries.length === 0) {
    return (
      <LoadingState
        message={isOnline ? 'Loading deliveries…' : 'Loading history…'}
      />
    );
  }

  if (error && deliveries.length === 0) {
    return (
      <ErrorState
        title="Couldn’t load deliveries"
        message={error}
        onRetry={() => void refresh()}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.bannerWrap}>
        <DutyModeBanner isOnline={isOnline} />
      </View>

      {visibleFilters.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterBar}
          contentContainerStyle={styles.filterRow}
        >
          {visibleFilters.map((option) => (
            <FilterChip
              key={option.key}
              label={option.label}
              selected={filter === option.key}
              onPress={() => setFilter(option.key)}
            />
          ))}
        </ScrollView>
      ) : (
        <View style={styles.historyLabel}>
          <AppText variant="heading">Past history</AppText>
        </View>
      )}

      <FlatList
        data={visibleDeliveries}
        keyExtractor={(delivery) => delivery.id}
        renderItem={({ item }) => (
          <DeliveryCard
            delivery={item}
            onPress={() => navigation.navigate('DeliveryDetails', { deliveryId: item.id })}
          />
        )}
        ItemSeparatorComponent={ListSeparator}
        ListEmptyComponent={
          <EmptyState
            title={
              isOnline
                ? 'No deliveries here'
                : 'No past deliveries yet'
            }
            message={
              isOnline
                ? 'Nothing matches this filter yet. Try All, or pull to refresh.'
                : 'Finished and failed deliveries appear here while offline. New work arrives as a notification — go online to accept.'
            }
            actionLabel={isOnline ? 'Show all' : 'Pull to refresh'}
            onAction={() =>
              isOnline ? setFilter('ALL') : void handleRefresh()
            }
          />
        }
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={() => void handleRefresh()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  bannerWrap: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  filterBar: {
    flexGrow: 0,
    flexShrink: 0,
  },
  filterRow: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  historyLabel: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  separator: {
    height: spacing.md,
  },
});
