/**
 * Hand-written, rule-abiding plan fixtures for tests. Each test copies and breaks one rule.
 */
import type { StudyPlan, StudySession } from '@/features/planner/types/planner';
import { asPlanId, asSessionId } from '@/services/api/ids';
import { toIsoDate } from '@/lib/calendarDate';
import { toIsoDateTime } from '@/lib/brands';

export function session(
  overrides: Omit<Partial<StudySession>, 'id'> & { id: string },
): StudySession {
  return {
    subject: 'Mathematics',
    kind: 'study',
    title: 'Practice problem set',
    objective: 'Work through mixed practice questions.',
    startsAt: toIsoDateTime('2026-12-08T17:00:00+05:30'),
    endsAt: toIsoDateTime('2026-12-08T17:45:00+05:30'),
    durationMinutes: 45,
    completed: false,
    version: 1,
    ...overrides,
    id: asSessionId(overrides.id),
  };
}

export const VALID_PLAN: StudyPlan = {
  planId: asPlanId('plan_0001'),
  version: 1,
  input: {
    examDate: toIsoDate('2026-12-11'),
    dailyMinutes: 90,
    subjects: ['Mathematics', 'Science'],
    adjustWhenBehind: false,
  },
  generatedAt: toIsoDateTime('2026-12-07T09:00:00+05:30'),
  studyDays: [toIsoDate('2026-12-08'), toIsoDate('2026-12-09')],
  sessions: [
    session({ id: 'plan_0001-s01' }),
    session({
      id: 'plan_0001-s02',
      subject: 'Science',
      startsAt: toIsoDateTime('2026-12-08T18:00:00+05:30'),
      endsAt: toIsoDateTime('2026-12-08T18:45:00+05:30'),
    }),
    session({
      id: 'plan_0001-s03',
      startsAt: toIsoDateTime('2026-12-09T17:00:00+05:30'),
      endsAt: toIsoDateTime('2026-12-09T18:30:00+05:30'),
      durationMinutes: 90,
    }),
  ],
  replanning: { enabled: false, mode: 'fixed', note: 'Your schedule stays fixed.' },
};

/** JSON round-trip: what the adapter would receive over the wire. */
export function wire(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value)) as unknown;
}
