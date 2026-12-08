/** Portfolio app calendar day in India Standard Time (YYYY-MM-DD). */
export const APP_TIME_ZONE = 'Asia/Kolkata';

export function calendarDateIso(
  date: Date = new Date(),
  timeZone: string = APP_TIME_ZONE,
): string {
  return date.toLocaleDateString('en-CA', { timeZone });
}
