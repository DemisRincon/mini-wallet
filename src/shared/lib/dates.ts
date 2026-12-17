/**
 * Dates are shown in Mexico City time (ADR-020, S16) whatever the server's or the
 * browser's zone: a server may render in UTC and a visitor could be anywhere, and the
 * same transaction must never read "Hoy" on the server and "Ayer" in the browser
 * (a hydration mismatch). Mexico has no daylight saving time since 2022.
 */
export const APP_TIME_ZONE = "America/Mexico_City";
const LOCALE = "es-MX";

const dayParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dayMonth = new Intl.DateTimeFormat(LOCALE, {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "long",
});
const dayMonthYear = new Intl.DateTimeFormat(LOCALE, {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});
const time = new Intl.DateTimeFormat(LOCALE, {
  timeZone: APP_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "2026-12-16": the calendar day in Mexico City (en-CA formats as YYYY-MM-DD). */
export function calendarDay(date: Date): string {
  return dayParts.format(date);
}

const DAY_MS = 86_400_000;
const dayNumber = (day: string) => Date.parse(`${day}T00:00:00Z`) / DAY_MS;

/** "Hoy", "Ayer", "14 de diciembre", or with the year when it is not this year. */
export function dayLabel(date: Date, now: Date): string {
  const day = calendarDay(date);
  const today = calendarDay(now);
  const difference = dayNumber(today) - dayNumber(day);
  if (difference === 0) return "Hoy";
  if (difference === 1) return "Ayer";
  return day.slice(0, 4) === today.slice(0, 4) ? dayMonth.format(date) : dayMonthYear.format(date);
}

/** "18:05": 24-hour clock, unambiguous without "a. m." / "p. m.". */
export function formatTime(date: Date): string {
  return time.format(date);
}

/** "16 de diciembre de 2026, 18:05": a full timestamp for receipts. */
export function formatDateTime(date: Date): string {
  return `${dayMonthYear.format(date)}, ${formatTime(date)}`;
}
