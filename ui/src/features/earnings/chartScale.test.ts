import { describe, expect, it } from 'vitest';

import { barHeight, dayOfMonth, earningsTrend, showDayLabel, trendLabel } from './chartScale';

describe('barHeight', () => {
  it('scales against the largest value', () => {
    expect(barHeight(100, 100, 160)).toBe(160);
    expect(barHeight(50, 100, 160)).toBe(80);
  });

  it('is zero when there is no earning', () => {
    expect(barHeight(0, 100, 160)).toBe(0);
    expect(barHeight(10, 0, 160)).toBe(0);
  });

  it('keeps a visible stub for small non-zero amounts', () => {
    expect(barHeight(1, 1000, 160)).toBe(4);
  });
});

describe('showDayLabel', () => {
  it('labels every day for a week', () => {
    expect([0, 1, 2, 3, 4, 5, 6].every((i) => showDayLabel(i, 7))).toBe(true);
  });

  it('labels every other day for two weeks and always the last day', () => {
    const labelled = Array.from({ length: 14 }, (_, i) => i).filter((i) =>
      showDayLabel(i, 14),
    );
    expect(labelled).toEqual([0, 2, 4, 6, 8, 10, 12, 13]);
  });

  it('labels every fifth day for a month and always the last day', () => {
    const labelled = Array.from({ length: 30 }, (_, i) => i).filter((i) =>
      showDayLabel(i, 30),
    );
    expect(labelled).toEqual([0, 5, 10, 15, 20, 25, 29]);
  });
});

describe('earningsTrend', () => {
  it('treats the first earning day as the baseline', () => {
    expect(earningsTrend(40, null)).toBe('flat');
    expect(earningsTrend(0, null)).toBe('empty');
  });

  it('marks a higher day as improving and a lower day as declining', () => {
    expect(earningsTrend(40, 0)).toBe('up');
    expect(earningsTrend(20, 40)).toBe('down');
    expect(earningsTrend(0, 40)).toBe('down');
  });

  it('marks an equal earning day as unchanged and a run of empty days as empty', () => {
    expect(earningsTrend(40, 40)).toBe('flat');
    expect(earningsTrend(0, 0)).toBe('empty');
  });
});

describe('trendLabel', () => {
  it('describes the comparison, and the first day as the start of the range', () => {
    expect(trendLabel('up', false)).toBe('Higher than the day before');
    expect(trendLabel('down', false)).toBe('Lower than the day before');
    expect(trendLabel('flat', true)).toBe('Start of this range');
    expect(trendLabel('empty', true)).toBe('No earnings this day');
  });
});

describe('dayOfMonth', () => {
  it('drops the leading zero', () => {
    expect(dayOfMonth('2026-12-06')).toBe('6');
    expect(dayOfMonth('2026-12-21')).toBe('21');
  });
});
