import { calendarDateIso } from '../common/calendar-date.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export type DailyEarningsPoint = {
  date: string;
  deliveries: number;
  amount: number;
};

/**
 * The last `days` calendar dates in IST (YYYY-MM-DD), oldest first and ending
 * with today. IST has no daylight saving, so stepping by 24h is exact.
 */
export function recentCalendarDates(days: number, now: Date = new Date()): string[] {
  const dates: string[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    dates.push(calendarDateIso(new Date(now.getTime() - offset * DAY_MS)));
  }
  return dates;
}

/**
 * One point per date, including days with no completed deliveries, so the
 * chart never has gaps. Records outside `dates` are ignored.
 */
export function buildDailySeries(
  dates: string[],
  records: { earnedOn: string; amount: number }[],
): DailyEarningsPoint[] {
  const byDate = new Map<string, DailyEarningsPoint>(
    dates.map((date) => [date, { date, deliveries: 0, amount: 0 }]),
  );

  for (const record of records) {
    const point = byDate.get(record.earnedOn);
    if (point) {
      point.deliveries += 1;
      point.amount += record.amount;
    }
  }

  return dates.map(
    (date) => byDate.get(date) ?? { date, deliveries: 0, amount: 0 },
  );
}
