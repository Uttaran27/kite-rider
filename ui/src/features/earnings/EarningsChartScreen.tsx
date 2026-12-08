import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';

import { AppText } from '../../components/AppText';
import { Card } from '../../components/Card';
import { DutyModeBanner } from '../../components/DutyModeBanner';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { FilterChip } from '../../components/FilterChip';
import { LoadingState } from '../../components/LoadingState';
import { colors, radius, spacing } from '../../theme';
import { useAuth } from '../auth/AuthContext';
import {
  barHeight,
  dayOfMonth,
  earningsTrend,
  EarningsTrend,
  showDayLabel,
  trendLabel,
} from './chartScale';
import { DailyEarnings, fetchDailyEarnings } from './earningsApi';
import { formatEarnedOn, formatRupee } from './earningsSummary';

const RANGES = [7, 14, 30] as const;
type Range = (typeof RANGES)[number];

const CHART_HEIGHT = 160;
/** Height of the flat line drawn for days with no earnings. */
const EMPTY_DAY_HEIGHT = 2;

const TREND_FILL: Record<EarningsTrend, { bar: string; selected: string }> = {
  up: { bar: colors.success, selected: colors.successStrong },
  down: { bar: colors.danger, selected: colors.dangerStrong },
  flat: { bar: colors.infoStrong, selected: colors.infoStrong },
  empty: { bar: colors.textMuted, selected: colors.neutralStrong },
};

const LEGEND: { trend: EarningsTrend; label: string }[] = [
  { trend: 'up', label: 'Improving' },
  { trend: 'down', label: 'Declining' },
  { trend: 'flat', label: 'Unchanged' },
  { trend: 'empty', label: 'No earnings' },
];
/** How often the chart re-fetches while the rider is online and the tab is open. */
const LIVE_REFRESH_MS = 30_000;

type LoadState = 'loading' | 'success' | 'error';
/**
 * initial: first load or range change, shows the full-screen loader.
 * refresh: pull-to-refresh, shows the spinner.
 * silent: background update (tab focus or live timer), no spinner, keeps the
 *         current chart if the request fails.
 */
type LoadMode = 'initial' | 'refresh' | 'silent';

function deliveryWord(count: number): string {
  return count === 1 ? 'delivery' : 'deliveries';
}

function trendCaptionColor(
  trend: EarningsTrend,
): 'successStrong' | 'dangerStrong' | 'infoStrong' | 'textMuted' {
  if (trend === 'up') return 'successStrong';
  if (trend === 'down') return 'dangerStrong';
  if (trend === 'flat') return 'infoStrong';
  return 'textMuted';
}

export function EarningsChartScreen() {
  const { isSignedIn, isRestoringSession, rider } = useAuth();
  const isOnline = rider?.availability === 'ONLINE';
  const isFocused = useIsFocused();
  const [range, setRange] = useState<Range>(14);
  const [data, setData] = useState<DailyEarnings | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const load = useCallback(async (nextRange: Range, mode: LoadMode) => {
    if (mode === 'initial') {
      setLoadState('loading');
    } else if (mode === 'refresh') {
      setRefreshing(true);
    }
    if (mode !== 'silent') {
      setErrorMessage(null);
    }

    try {
      const next = await fetchDailyEarnings(nextRange);
      setData(next);
      // Keep the tapped day if it is still in range. Otherwise leave the
      // chart unselected so the first tap is what reveals a day.
      setSelectedDate((current) =>
        current && next.days.some((day) => day.date === current) ? current : null,
      );
      setLoadState('success');
    } catch (error) {
      // A failed background update should not wipe a chart that is already on screen.
      if (mode !== 'silent') {
        setErrorMessage(
          error instanceof Error ? error.message : 'Could not load the earnings chart.',
        );
        setLoadState('error');
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isRestoringSession || !isSignedIn) {
      return;
    }
    void load(range, 'initial');
  }, [isSignedIn, isRestoringSession, range, load]);

  // Reload whenever the tab comes into view, so a delivery completed in the
  // meantime shows up as soon as the rider returns here.
  useFocusEffect(
    useCallback(() => {
      if (!isRestoringSession && isSignedIn) {
        void load(range, 'silent');
      }
    }, [isRestoringSession, isSignedIn, range, load]),
  );

  // Live updates while online, matching the red "Live" state on the other tabs.
  const shouldPoll = isOnline && isFocused && isSignedIn && !isRestoringSession;
  useEffect(() => {
    if (!shouldPoll) {
      return;
    }
    const timer = setInterval(() => {
      void load(range, 'silent');
    }, LIVE_REFRESH_MS);
    return () => clearInterval(timer);
  }, [shouldPoll, range, load]);

  if (loadState === 'error') {
    return (
      <ErrorState
        message={errorMessage ?? 'Could not load the earnings chart.'}
        onRetry={() => void load(range, 'initial')}
      />
    );
  }

  if (!data) {
    return <LoadingState message="Loading chart…" />;
  }

  const days = data.days.map((day, index) => ({
    ...day,
    isFirst: index === 0,
    trend: earningsTrend(day.amount, index === 0 ? null : data.days[index - 1].amount),
  }));
  const maxAmount = Math.max(0, ...days.map((day) => day.amount));
  const selected = days.find((day) => day.date === selectedDate) ?? null;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => void load(range, 'refresh')} />
      }
    >
      <Pressable
        accessible={false}
        onPress={() => setSelectedDate(null)}
        style={styles.dismissLayer}
      >
      <DutyModeBanner
        isOnline={isOnline}
        onlineMessage="Live — updates every 30 seconds and as you complete deliveries."
        offlineMessage="Offline — past earnings only. Go online to see updates live."
      />

      <View style={styles.rangeRow}>
        {RANGES.map((option) => (
          <FilterChip
            key={option}
            label={`${option} days`}
            selected={range === option}
            onPress={() => {
              setSelectedDate(null);
              setRange(option);
            }}
          />
        ))}
      </View>

      <Card style={styles.summaryCard}>
        <AppText variant="caption" color="textMuted">
          {formatEarnedOn(data.from)} – {formatEarnedOn(data.to)}
        </AppText>
        <AppText variant="title" color="successStrong">
          {formatRupee(data.totalAmount)}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {data.totalDeliveries} completed {deliveryWord(data.totalDeliveries)} in the last {range}{' '}
          days
        </AppText>
      </Card>

      {data.totalAmount === 0 ? (
        <EmptyState
          title="No earnings in this range"
          message="Complete a delivery and it will show up on this chart."
        />
      ) : (
        <Card style={styles.chartCard}>
          <View
            style={styles.legend}
            accessibilityLabel="Green means improving, red means declining, blue means unchanged, grey means no earnings"
          >
            {LEGEND.map((item) => (
              <View key={item.trend} style={styles.legendItem}>
                <View
                  style={[styles.legendSwatch, { backgroundColor: TREND_FILL[item.trend].bar }]}
                />
                <AppText variant="caption" color="textSecondary">
                  {item.label}
                </AppText>
              </View>
            ))}
          </View>
          <View style={styles.chartArea}>
            {days.map((day, index) => {
              const isSelected = day.date === selected?.date;
              const height =
                day.amount > 0
                  ? barHeight(day.amount, maxAmount, CHART_HEIGHT)
                  : EMPTY_DAY_HEIGHT;

              return (
                <Pressable
                  key={day.date}
                  onPress={(event) => {
                    event.stopPropagation();
                    setSelectedDate((current) => (current === day.date ? null : day.date));
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${formatEarnedOn(day.date)}: ${day.deliveries} ${deliveryWord(day.deliveries)}, ${formatRupee(day.amount)}. ${trendLabel(day.trend, day.isFirst)}`}
                  accessibilityState={{ selected: isSelected }}
                  style={({ pressed }) => [
                    styles.column,
                    (pressed || isSelected) && styles.columnSelected,
                  ]}
                >
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: isSelected && day.amount === 0 ? 12 : height,
                          width: isSelected ? '100%' : '70%',
                          backgroundColor: isSelected
                            ? TREND_FILL[day.trend].selected
                            : TREND_FILL[day.trend].bar,
                        },
                        day.amount === 0 && styles.emptyBar,
                      ]}
                    />
                  </View>
                  <AppText
                    variant="caption"
                    color={isSelected ? 'textPrimary' : 'textMuted'}
                    numberOfLines={1}
                    style={[styles.dayLabel, isSelected && styles.dayLabelSelected]}
                  >
                    {showDayLabel(index, days.length) || isSelected ? dayOfMonth(day.date) : ''}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          {selected ? (
            <View style={styles.detail}>
              <AppText variant="bodyStrong">{formatEarnedOn(selected.date)}</AppText>
              <AppText variant="body" color="textSecondary">
                {selected.deliveries} {deliveryWord(selected.deliveries)} ·{' '}
                {formatRupee(selected.amount)} earned
              </AppText>
              <AppText variant="caption" color={trendCaptionColor(selected.trend)}>
                {trendLabel(selected.trend, selected.isFirst)}
              </AppText>
            </View>
          ) : (
            <AppText variant="caption" color="textMuted">
              Tap a day to see what you earned.
            </AppText>
          )}
        </Card>
      )}

      <AppText variant="caption" color="textMuted">
        Earnings are counted on the day in India time (IST) when a delivery is completed. Tap a
        day to see what you earned, or anywhere else to close it.
      </AppText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
  },
  dismissLayer: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  rangeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  summaryCard: {
    gap: spacing.xs,
  },
  chartCard: {
    gap: spacing.lg,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.sm,
    // An opaque background is required or the browser ignores taps on the empty part of a day.
    backgroundColor: colors.surface,
    cursor: 'pointer',
  },
  columnSelected: {
    backgroundColor: colors.neutralSoft,
  },
  barTrack: {
    height: CHART_HEIGHT,
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
  },
  bar: {
    alignSelf: 'center',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  emptyBar: {
    borderRadius: radius.pill,
  },
  dayLabel: {
    minHeight: 16,
    textAlign: 'center',
  },
  dayLabelSelected: {
    fontWeight: '700',
  },
  detail: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
  },
});
