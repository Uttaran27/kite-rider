import { describe, expect, it } from 'vitest';

import { buildDailySeries, recentCalendarDates } from './daily-series.js';

describe('recentCalendarDates', () => {
  it('returns consecutive IST dates, oldest first, ending today', () => {
    // 10:00 IST on 6 Dec is 04:30 UTC, still 6 Dec in both zones.
    const now = new Date('2026-12-06T04:30:00.000Z');

    expect(recentCalendarDates(3, now)).toEqual(['2026-12-04', '2026-12-05', '2026-12-06']);
  });

  it('uses the IST date, not the UTC date, near midnight', () => {
    // 01:00 IST on 7 Dec is 19:30 UTC on 6 Dec.
    const now = new Date('2026-12-06T19:30:00.000Z');

    expect(recentCalendarDates(1, now)).toEqual(['2026-12-07']);
  });
});

describe('buildDailySeries', () => {
  const dates = ['2026-12-04', '2026-12-05', '2026-12-06'];

  it('fills days with no earnings with zeros', () => {
    const series = buildDailySeries(dates, []);

    expect(series).toEqual([
      { date: '2026-12-04', deliveries: 0, amount: 0 },
      { date: '2026-12-05', deliveries: 0, amount: 0 },
      { date: '2026-12-06', deliveries: 0, amount: 0 },
    ]);
  });

  it('sums deliveries and amounts per day', () => {
    const series = buildDailySeries(dates, [
      { earnedOn: '2026-12-05', amount: 60 },
      { earnedOn: '2026-12-05', amount: 75 },
      { earnedOn: '2026-12-06', amount: 50 },
    ]);

    expect(series[1]).toEqual({ date: '2026-12-05', deliveries: 2, amount: 135 });
    expect(series[2]).toEqual({ date: '2026-12-06', deliveries: 1, amount: 50 });
  });

  it('ignores records outside the requested dates', () => {
    const series = buildDailySeries(dates, [
      { earnedOn: '2026-11-01', amount: 999 },
      { earnedOn: '2026-12-07', amount: 999 },
    ]);

    expect(series.every((point) => point.amount === 0)).toBe(true);
  });
});
