/**
 * Deterministic mock plan generator ("server-side" logic of the mock backend).
 * Not an optimisation algorithm (assessment p.3, R-PLAN-07): it fills study days with fixed-size
 * blocks in a fixed order. Identical input + plan id + clock always yields an identical plan.
 */
import { PLAN_LIMITS } from '@/features/planner/constants';
import type {
  PlanId,
  PlannerInput,
  StudyPlan,
  StudySession,
  Subject,
} from '@/features/planner/types/planner';
import { asSessionId } from '@/services/api/ids';
import { addDays, compareIsoDates } from '@/lib/calendarDate';
import { addMinutes, istDateTime } from '@/lib/istTime';
import type { IsoDate, IsoDateTime } from '@/types/common';

import { CATCH_UP_ACTIVITY, STUDY_ACTIVITIES } from './fixtures/studyContent';
import {
  ADJUSTABLE_SCHEDULE,
  FIXED_SCHEDULE,
  type ScheduleFixture,
} from './fixtures/scheduleFixtures';

export const DAY_START_TIME = '17:00';
export const BREAK_MINUTES = 15;
export const MAX_SESSIONS_PER_DAY = 3;
export const MIN_SESSION_MINUTES = 30;
const BLOCK_MINUTES = 15;

export interface GenerateOptions {
  readonly input: PlannerInput;
  readonly planId: PlanId;
  /** The backend's "today" (the injected demo date). Study days start the day after. */
  readonly today: IsoDate;
  readonly generatedAt: IsoDateTime;
}

/** Days strictly between today and the exam date, capped at seven (DECISIONS D-17). */
export function selectStudyDays(today: IsoDate, examDate: IsoDate): readonly IsoDate[] {
  return Array.from({ length: PLAN_LIMITS.maxStudyDays }, (_, i) => addDays(today, i + 1)).filter(
    (day) => compareIsoDates(day, examDate) < 0,
  );
}

/** Spread up to 12 sessions over the days, at most 3 a day and at least 30 minutes each. */
export function sessionsPerDay(dayCount: number, dailyMinutes: number): readonly number[] {
  const perDayCap = Math.min(MAX_SESSIONS_PER_DAY, Math.floor(dailyMinutes / MIN_SESSION_MINUTES));
  const base = Math.floor(PLAN_LIMITS.maxSessions / dayCount);
  const extra = PLAN_LIMITS.maxSessions % dayCount;
  return Array.from({ length: dayCount }, (_, i) =>
    Math.max(1, Math.min(perDayCap, base + (i < extra ? 1 : 0))),
  );
}

/** Split the daily minutes into `count` blocks of 15-minute multiples, longest first. */
export function splitMinutes(dailyMinutes: number, count: number): readonly number[] {
  const blocks = dailyMinutes / BLOCK_MINUTES;
  const base = Math.floor(blocks / count);
  const extra = blocks % count;
  return Array.from({ length: count }, (_, i) => (base + (i < extra ? 1 : 0)) * BLOCK_MINUTES);
}

export function generateStudyPlan({
  input,
  planId,
  today,
  generatedAt,
}: GenerateOptions): StudyPlan {
  const fixture: ScheduleFixture = input.adjustWhenBehind ? ADJUSTABLE_SCHEDULE : FIXED_SCHEDULE;
  const studyDays = selectStudyDays(today, input.examDate);
  const reservedDay =
    fixture.reserveLastDayFromDays !== null && studyDays.length >= fixture.reserveLastDayFromDays;
  const counts = studyDays.length > 0 ? sessionsPerDay(studyDays.length, input.dailyMinutes) : [];

  const subjectUses = new Map<Subject, number>();
  let subjectCursor = 0;
  const nextSubject = (): Subject => {
    const subject = input.subjects[subjectCursor % input.subjects.length] ?? 'Mathematics';
    subjectCursor += 1;
    return subject;
  };

  const sessions: StudySession[] = studyDays.flatMap((day, dayIndex) => {
    const isCatchUpDay = reservedDay && dayIndex === studyDays.length - 1;
    let start = istDateTime(day, DAY_START_TIME);
    return splitMinutes(input.dailyMinutes, counts[dayIndex] ?? 1).map((minutes, slot) => {
      const subject = nextSubject();
      const uses = subjectUses.get(subject) ?? 0;
      subjectUses.set(subject, uses + 1);
      const activities = STUDY_ACTIVITIES[subject];
      const activity = isCatchUpDay
        ? CATCH_UP_ACTIVITY
        : (activities[uses % activities.length] ?? CATCH_UP_ACTIVITY);
      const startsAt = start;
      const endsAt = addMinutes(startsAt, minutes);
      start = addMinutes(endsAt, BREAK_MINUTES);
      return {
        id: asSessionId(`${planId}-d${String(dayIndex + 1)}s${String(slot + 1)}`),
        subject,
        kind: isCatchUpDay ? 'catchUp' : 'study',
        title: isCatchUpDay ? `${activity.title}: ${subject}` : activity.title,
        objective: activity.objective,
        startsAt,
        endsAt,
        durationMinutes: minutes,
        completed: false,
        version: 1,
      } satisfies StudySession;
    });
  });

  return {
    planId,
    version: 1,
    input,
    generatedAt,
    studyDays,
    sessions,
    replanning: {
      enabled: input.adjustWhenBehind,
      mode: fixture.mode,
      note: fixture.note({ studyDays: studyDays.length, reservedDay }),
    },
  };
}
