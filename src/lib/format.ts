/**
 * Presentation formatters. All learner-facing dates and times are shown in Asia/Kolkata
 * (assessment p.2, R-VAL-03) regardless of the viewer's machine time zone.
 */
import { DISPLAY_TIME_ZONE } from '@/features/planner/constants';
import type { IsoDate, IsoDateTime } from '@/types/common';

const IST_OFFSET = '+05:30';
const MS_PER_MINUTE = 60_000;

const dayLabelFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: DISPLAY_TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const longDateFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: DISPLAY_TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const timeFormat = new Intl.DateTimeFormat('en-IN', {
  timeZone: DISPLAY_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

/** Midnight of a calendar date in India Standard Time. */
function istMidnight(date: IsoDate): Date {
  return new Date(`${date}T00:00:00${IST_OFFSET}`);
}

/** "Tue, 8 Dec" */
export function formatDayLabel(date: IsoDate): string {
  return dayLabelFormat.format(istMidnight(date));
}

/** "Mon, 7 Dec 2026" */
export function formatLongDate(date: IsoDate): string {
  return longDateFormat.format(istMidnight(date));
}

/** "5:00 pm" in IST */
export function formatTime(instant: IsoDateTime | Date): string {
  const value = instant instanceof Date ? instant : new Date(instant);
  return timeFormat.format(value).toLowerCase();
}

/** "5:00 pm – 5:45 pm" in IST */
export function formatTimeRange(startsAt: IsoDateTime, durationMinutes: number): string {
  const start = new Date(startsAt);
  const end = new Date(start.getTime() + durationMinutes * MS_PER_MINUTE);
  return `${formatTime(start)} – ${formatTime(end)}`;
}

/** 45 → "45 min", 120 → "2 h", 105 → "1 h 45 min" */
export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${String(minutes)} min`;
  if (minutes === 0) return `${String(hours)} h`;
  return `${String(hours)} h ${String(minutes)} min`;
}
