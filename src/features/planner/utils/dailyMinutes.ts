import { DAILY_MINUTES } from '../constants';

import { parseDailyMinutes } from './validation';

/**
 * Next value for the −/+ steppers: one 15-minute step in `direction`, snapped to the valid grid
 * (30, 45 … 240) and clamped to the allowed range. Typing remains free; validation explains
 * anything invalid that is typed.
 */
export function stepDailyMinutes(value: string, direction: 1 | -1): string {
  const { min, max, step } = DAILY_MINUTES;
  const current = parseDailyMinutes(value);
  if (current === null) return String(min);

  const offset = current % step;
  const next =
    offset === 0
      ? current + direction * step
      : direction === 1
        ? current - offset + step
        : current - offset;
  return String(Math.min(max, Math.max(min, next)));
}
