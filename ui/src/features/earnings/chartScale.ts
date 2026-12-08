/** Pixel height of a bar, scaled against the largest value in the chart. */
export function barHeight(amount: number, maxAmount: number, maxHeight: number): number {
  if (amount <= 0 || maxAmount <= 0) {
    return 0;
  }
  // Keep a visible stub for any non-zero day so small earnings still show.
  return Math.max(4, Math.round((amount / maxAmount) * maxHeight));
}

/** Show every Nth day label so long ranges do not overlap; the last day is always labelled. */
export function showDayLabel(index: number, total: number): boolean {
  const step = total <= 7 ? 1 : total <= 14 ? 2 : 5;
  return index % step === 0 || index === total - 1;
}

/** Day of month for a YYYY-MM-DD string, e.g. "2026-12-06" -> "6". */
export function dayOfMonth(isoDate: string): string {
  return String(Number(isoDate.slice(8, 10)));
}

/** How a day's earnings compare with the previous day on the chart. */
export type EarningsTrend = 'up' | 'down' | 'flat' | 'empty';

/**
 * Day-over-day trend. Pass `null` for the first day in the range: an earning
 * there is the baseline (flat), not an improvement, because there is no
 * earlier day on the chart to compare with.
 * A day with no earnings after a day that had some is "down".
 */
export function earningsTrend(amount: number, previousAmount: number | null): EarningsTrend {
  if (previousAmount === null) {
    return amount > 0 ? 'flat' : 'empty';
  }
  if (amount <= 0 && previousAmount <= 0) {
    return 'empty';
  }
  if (amount > previousAmount) {
    return 'up';
  }
  if (amount < previousAmount) {
    return 'down';
  }
  return 'flat';
}

export function trendLabel(trend: EarningsTrend, isFirstDay: boolean): string {
  if (isFirstDay && trend !== 'empty') {
    return 'Start of this range';
  }
  switch (trend) {
    case 'up':
      return 'Higher than the day before';
    case 'down':
      return 'Lower than the day before';
    case 'flat':
      return 'Same as the day before';
    case 'empty':
      return 'No earnings this day';
  }
}
