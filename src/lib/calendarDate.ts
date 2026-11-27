/**
 * Calendar-date helpers for `YYYY-MM-DD` values.
 *
 * Exam and demo dates are *calendar dates*, not instants. They are compared as strings
 * (zero-padded ISO dates sort lexicographically) and shifted with UTC arithmetic, so the
 * viewer's machine time zone can never move a date across midnight. No `new Date('YYYY-MM-DD')`
 * value is ever read back in local time.
 */
import { DEFAULT_DEMO_DATE } from '@/features/planner/constants';
import type { IsoDate } from '@/types/common';

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

/** Returns the value as an `IsoDate` if it is a real `YYYY-MM-DD` calendar date, else `null`. */
export function parseIsoDate(value: unknown): IsoDate | null {
  if (typeof value !== 'string') return null;
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) return null;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const probe = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day;
  return isRealDate ? (value as IsoDate) : null;
}

/** For trusted constants: converts or throws, so a typo can never become a silent bad date. */
export function toIsoDate(value: string): IsoDate {
  const parsed = parseIsoDate(value);
  if (!parsed) throw new Error(`Invalid calendar date constant: "${value}"`);
  return parsed;
}

/** Negative if `a` is before `b`, zero if equal, positive if after. */
export function compareIsoDates(a: IsoDate, b: IsoDate): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Calendar arithmetic in UTC; returns another `YYYY-MM-DD` date. */
export function addDays(date: IsoDate, days: number): IsoDate {
  const [year, month, day] = date.split('-').map(Number);
  const shifted = new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1) + days * MS_PER_DAY);
  return toIsoDate(shifted.toISOString().slice(0, 10));
}

export const FALLBACK_DEMO_DATE: IsoDate = toIsoDate(DEFAULT_DEMO_DATE);

export type DemoDateResolution =
  | { readonly date: IsoDate; readonly source: 'env' }
  | { readonly date: IsoDate; readonly source: 'default' }
  | { readonly date: IsoDate; readonly source: 'invalidEnv'; readonly rejectedValue: string };

/**
 * Resolves the injectable demo date (assessment p.2) from `VITE_DEMO_DATE`.
 * The operating system's "today" is never used.
 */
export function resolveDemoDate(envValue: string | undefined): DemoDateResolution {
  if (envValue === undefined || envValue.trim() === '') {
    return { date: FALLBACK_DEMO_DATE, source: 'default' };
  }
  const parsed = parseIsoDate(envValue.trim());
  if (parsed) return { date: parsed, source: 'env' };
  return { date: FALLBACK_DEMO_DATE, source: 'invalidEnv', rejectedValue: envValue };
}
