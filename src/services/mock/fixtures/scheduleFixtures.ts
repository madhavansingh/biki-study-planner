/**
 * The two scheduling fixtures selected by "Adjust future sessions when I fall behind"
 * (assessment p.1 R-CTRL-08, p.4 SM-04). The difference is structural, not just wording:
 *
 * - ADJUSTABLE (switch on): the last study day is reserved as catch-up time. Its sessions are
 *   `catchUp` sessions that can absorb missed work, so fewer new-material sessions are planned.
 * - FIXED (switch off): every study day carries new-material sessions; nothing is held back.
 */
import type { ScheduleMode } from '@/features/planner/types/planner';

export interface ScheduleFixture {
  readonly mode: ScheduleMode;
  /** Reserve the final study day for catch-up when the plan has at least this many days. */
  readonly reserveLastDayFromDays: number | null;
  readonly note: (context: { readonly studyDays: number; readonly reservedDay: boolean }) => string;
}

export const ADJUSTABLE_SCHEDULE: ScheduleFixture = {
  mode: 'adjustable',
  reserveLastDayFromDays: 2,
  note: ({ reservedDay }) =>
    reservedDay
      ? 'Adjust when behind is on: your last study day is kept as catch-up time, so future sessions can be adjusted if you fall behind.'
      : 'Adjust when behind is on, but there is only one study day before your exam, so there is no spare day to adjust into.',
};

export const FIXED_SCHEDULE: ScheduleFixture = {
  mode: 'fixed',
  reserveLastDayFromDays: null,
  note: () =>
    'Adjust when behind is off: every study day has new sessions and the future schedule stays as it is if you fall behind.',
};
