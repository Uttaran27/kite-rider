import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { DutyModeBanner } from '../../components/DutyModeBanner';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { FilterChip } from '../../components/FilterChip';
import { LoadingState } from '../../components/LoadingState';
import { StatBox } from '../../components/StatBox';
import { colors, spacing } from '../../theme';
import { EarningsRecord, EarningsStatus } from '../../types/earnings';
import { useAuth } from '../auth/AuthContext';
import {
  EarningsSummary,
  fetchEarningsHistory,
  fetchEarningsSummary,
} from './earningsApi';
import { formatRupee } from './earningsSummary';
import { EarningsRow } from './EarningsRow';

type LoadState = 'loading' | 'success' | 'error';
type EarningsFilter = 'ALL' | EarningsStatus;

const FILTERS: { key: EarningsFilter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'PAID', label: 'Paid' },
];

function ListSeparator() {
  return <View style={styles.separator} />;
}

export function EarningsScreen() {
  const { isSignedIn, isRestoringSession, rider } = useAuth();
  const isOnline = rider?.availability === 'ONLINE';
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [records, setRecords] = useState<EarningsRecord[]>([]);
  const [summary, setSummary] = useState<EarningsSummary | null>(null);
  const [filter, setFilter] = useState<EarningsFilter>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const loadEarnings = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoadState('loading');
    }
    setErrorMessage(null);

    try {
      const [nextSummary, history] = await Promise.all([
        fetchEarningsSummary(),
        fetchEarningsHistory({ page: 1, limit: 50 }),
      ]);
      setSummary(nextSummary);
      setRecords(history.records);
      setLoadState('success');
    } catch (error) {
      setRecords([]);
      setSummary(null);
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not load earnings.',
      );
      setLoadState('error');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isRestoringSession || !isSignedIn) {
      return;
    }
    void loadEarnings();
  }, [isSignedIn, isRestoringSession, loadEarnings]);

  useFocusEffect(
    useCallback(() => {
      if (!isRestoringSession && isSignedIn) {
        void loadEarnings(true);
      }
    }, [isRestoringSession, isSignedIn, loadEarnings]),
  );

  const visibleRecords =
    filter === 'ALL' ? records : records.filter((record) => record.status === filter);

  if (loadState === 'loading') {
    return <LoadingState message="Loading earnings…" />;
  }

  if (loadState === 'error') {
    return (
      <ErrorState
        message={errorMessage ?? 'Could not load earnings.'}
        onRetry={() => void loadEarnings()}
      />
    );
  }

  const listHeader = (
    <View style={styles.header}>
      <DutyModeBanner
        isOnline={isOnline}
        onlineMessage="Live — earnings update when you complete deliveries. New jobs also alert via notifications."
        offlineMessage="Offline — past history only. Upcoming assignments alert you with a notification; go online to accept."
      />

      <Card style={styles.summaryCard}>
        <AppText variant="caption" color="textMuted">
          Today ({summary?.today ?? '—'})
        </AppText>
        <AppText variant="title" color="successStrong">
          {formatRupee(summary?.todayEarnings ?? 0)}
        </AppText>
        <View style={styles.statsRow}>
          <StatBox
            value={String(summary?.todayCompletedCount ?? 0)}
            label="Deliveries today"
          />
          <StatBox
            value={formatRupee(summary?.openAmount ?? 0)}
            label={`To complete · ${summary?.openCount ?? 0} left`}
          />
        </View>
        <View style={styles.statsRow}>
          <StatBox
            value={formatRupee(summary?.pendingTotal ?? 0)}
            label="Awaiting approval"
          />
          <StatBox value={formatRupee(summary?.approvedTotal ?? 0)} label="Approved" />
        </View>
        <View style={styles.statsRow}>
          <StatBox value={formatRupee(summary?.paidTotal ?? 0)} label="Paid" />
        </View>
        <AppText variant="caption" color="textMuted">
          Total earned {formatRupee(summary?.lifetimeTotal ?? 0)}. Completed deliveries wait for
          approval, then get paid.
        </AppText>
      </Card>

      <View style={styles.filterRow}>
        {FILTERS.map((option) => (
          <FilterChip
            key={option.key}
            label={option.label}
            selected={filter === option.key}
            onPress={() => setFilter(option.key)}
          />
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <FlatList
        data={visibleRecords}
        keyExtractor={(record) => record.id}
        renderItem={({ item }) => <EarningsRow record={item} />}
        ItemSeparatorComponent={ListSeparator}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <EmptyState
            title="No earnings here"
            message="Nothing matches this filter yet. Try All, or complete more deliveries."
            actionLabel="Show all"
            onAction={() => setFilter('ALL')}
          />
        }
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={() => {
          void loadEarnings(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  header: {
    gap: spacing.lg,
    marginBottom: spacing.md,
    paddingTop: spacing.lg,
  },
  summaryCard: {
    gap: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  separator: {
    height: spacing.md,
  },
});
