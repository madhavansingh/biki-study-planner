/**
 * Instants in India Standard Time (UTC+05:30, no daylight saving). Timestamps produced here always
 * carry an explicit `+05:30` offset, so they are never ambiguous (assessment p.2, R-VAL-03).
 */
import type { IsoDate, IsoDateTime } from '@/types/common';

import { toIsoDate } from './calendarDate';
import { toIsoDateTime } from './brands';

const IST_OFFSET = '+05:30';
const IST_OFFSET_MS = 330 * 60_000;
const MS_PER_MINUTE = 60_000;
const HH_MM = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** `2026-12-08` + `17:00` → `2026-12-08T17:00:00+05:30`. */
export function istDateTime(date: IsoDate, time: string): IsoDateTime {
  if (!HH_MM.test(time)) throw new Error(`Invalid HH:MM time: "${time}"`);
  return toIsoDateTime(`${date}T${time}:00${IST_OFFSET}`);
}

/** Formats an epoch-millisecond instant as an IST timestamp with offset. */
function fromEpochMs(ms: number): IsoDateTime {
  const shifted = new Date(ms + IST_OFFSET_MS).toISOString(); // wall-clock IST, labelled Z
  return toIsoDateTime(`${shifted.slice(0, 19)}${IST_OFFSET}`);
}

export function addMinutes(instant: string, minutes: number): IsoDateTime {
  return fromEpochMs(Date.parse(instant) + minutes * MS_PER_MINUTE);
}

/** The IST calendar date an instant falls on. */
export function istDateOf(instant: string): IsoDate {
  return toIsoDate(new Date(Date.parse(instant) + IST_OFFSET_MS).toISOString().slice(0, 10));
}

export function minutesBetween(start: string, end: string): number {
  return (Date.parse(end) - Date.parse(start)) / MS_PER_MINUTE;
}

/** Epoch milliseconds of 00:00 IST on a calendar date. */
export function istMidnightMs(date: IsoDate): number {
  return Date.parse(`${date}T00:00:00${IST_OFFSET}`);
}
