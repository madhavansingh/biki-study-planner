import type { PlannerInput } from '@/features/planner/types/planner';
import { checkPlanIntegrity } from '@/services/api/planIntegrity';
import { asPlanId } from '@/services/api/ids';
import { studyPlanSchema } from '@/services/api/schemas';
import { toIsoDate } from '@/lib/calendarDate';
import { istDateOf, istMidnightMs, minutesBetween } from '@/lib/istTime';
import { toIsoDateTime } from '@/lib/brands';
import { DAILY_MINUTES, SUBJECTS } from '@/features/planner/constants';

import { generateStudyPlan, sessionsPerDay, splitMinutes } from './generator';

const TODAY = toIsoDate('2026-12-07');

function plan(overrides: Partial<PlannerInput> = {}) {
  return generateStudyPlan({
    input: {
      examDate: toIsoDate('2026-12-20'),
      dailyMinutes: 120,
      subjects: ['Mathematics', 'Science', 'English'],
      adjustWhenBehind: false,
      ...overrides,
    },
    planId: asPlanId('plan_0001'),
    today: TODAY,
    generatedAt: toIsoDateTime('2026-12-07T09:00:00+05:30'),
  });
}

describe('generateStudyPlan', () => {
  it('produces a plan that passes the same schema and integrity checks as the adapter', () => {
    const generated = plan();
    expect(studyPlanSchema.safeParse(JSON.parse(JSON.stringify(generated))).success).toBe(true);
    expect(checkPlanIntegrity(generated)).toEqual([]);
  });

  it('never exceeds 7 days or 12 sessions, for every allowed duration', () => {
    const allowed = Array.from(
      { length: (DAILY_MINUTES.max - DAILY_MINUTES.min) / DAILY_MINUTES.step + 1 },
      (_, i) => DAILY_MINUTES.min + i * DAILY_MINUTES.step,
    );
    expect(allowed).toHaveLength(15);
    for (const minutes of allowed) {
      for (const adjustWhenBehind of [true, false]) {
        const generated = plan({
          dailyMinutes: minutes,
          adjustWhenBehind,
          subjects: [...SUBJECTS],
        });
        expect(generated.studyDays.length).toBeLessThanOrEqual(7);
        expect(generated.sessions.length).toBeLessThanOrEqual(12);
        expect(checkPlanIntegrity(generated)).toEqual([]);
      }
    }
  });

  it('uses only the selected subjects', () => {
    const generated = plan({ subjects: ['History'] });
    expect(new Set(generated.sessions.map((s) => s.subject))).toEqual(new Set(['History']));
  });

  it('respects daily capacity and never overlaps', () => {
    const generated = plan({ dailyMinutes: 75 });
    for (const day of generated.studyDays) {
      const sessions = generated.sessions
        .filter((s) => istDateOf(s.startsAt) === day)
        .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
      expect(sessions.reduce((sum, s) => sum + s.durationMinutes, 0)).toBeLessThanOrEqual(75);
      sessions.slice(1).forEach((s, i) => {
        expect(Date.parse(s.startsAt)).toBeGreaterThanOrEqual(
          Date.parse(sessions[i]?.endsAt ?? ''),
        );
      });
    }
  });

  it('uses unique ids, positive durations and +05:30 timestamps matching the duration', () => {
    const generated = plan();
    expect(new Set(generated.sessions.map((s) => s.id)).size).toBe(generated.sessions.length);
    for (const s of generated.sessions) {
      expect(s.startsAt).toMatch(/\+05:30$/);
      expect(s.endsAt).toMatch(/\+05:30$/);
      expect(s.durationMinutes).toBeGreaterThan(0);
      expect(minutesBetween(s.startsAt, s.endsAt)).toBe(s.durationMinutes);
    }
  });

  it('schedules nothing on or after the exam date', () => {
    const generated = plan({ examDate: toIsoDate('2026-12-10') });
    expect(generated.studyDays).toEqual(['2026-12-08', '2026-12-09']);
    for (const s of generated.sessions) {
      expect(Date.parse(s.endsAt)).toBeLessThanOrEqual(istMidnightMs(toIsoDate('2026-12-10')));
    }
  });

  it('returns a valid empty plan when no study day fits before the exam', () => {
    const generated = plan({ examDate: toIsoDate('2026-12-08') });
    expect(generated.studyDays).toEqual([]);
    expect(generated.sessions).toEqual([]);
    expect(checkPlanIntegrity(generated)).toEqual([]);
  });

  it('is deterministic for identical input', () => {
    expect(plan()).toEqual(plan());
  });

  it('records the original configuration', () => {
    const generated = plan({ dailyMinutes: 90 });
    expect(generated.input).toEqual({
      examDate: '2026-12-20',
      dailyMinutes: 90,
      subjects: ['Mathematics', 'Science', 'English'],
      adjustWhenBehind: false,
    });
  });
});

describe('replanning fixtures', () => {
  const adjustable = plan({ adjustWhenBehind: true });
  const fixed = plan({ adjustWhenBehind: false });

  it('records the boolean and the schedule mode', () => {
    expect(adjustable.replanning).toMatchObject({ enabled: true, mode: 'adjustable' });
    expect(fixed.replanning).toMatchObject({ enabled: false, mode: 'fixed' });
  });

  it('adjustable reserves the last study day as catch-up time; fixed does not', () => {
    const lastDay = adjustable.studyDays.at(-1);
    const catchUps = adjustable.sessions.filter((s) => s.kind === 'catchUp');
    expect(catchUps.length).toBeGreaterThan(0);
    expect(catchUps.every((s) => istDateOf(s.startsAt) === lastDay)).toBe(true);
    expect(fixed.sessions.some((s) => s.kind === 'catchUp')).toBe(false);
  });

  it('produces an observably different schedule from the same input', () => {
    const studyCount = (p: typeof fixed) => p.sessions.filter((s) => s.kind === 'study').length;
    expect(studyCount(adjustable)).toBeLessThan(studyCount(fixed));
    expect(adjustable.sessions.map((s) => s.title)).not.toEqual(fixed.sessions.map((s) => s.title));
    expect(adjustable.replanning.note).not.toBe(fixed.replanning.note);
  });

  it('explains when a single study day leaves no room to adjust', () => {
    const oneDay = plan({ adjustWhenBehind: true, examDate: toIsoDate('2026-12-09') });
    expect(oneDay.sessions.some((s) => s.kind === 'catchUp')).toBe(false);
    expect(oneDay.replanning.note).toMatch(/only one study day/);
  });
});

describe('allocation helpers', () => {
  it('spreads at most 12 sessions with at most 3 a day', () => {
    expect(sessionsPerDay(7, 240)).toEqual([2, 2, 2, 2, 2, 1, 1]);
    expect(sessionsPerDay(2, 240)).toEqual([3, 3]);
    expect(sessionsPerDay(7, 30)).toEqual([1, 1, 1, 1, 1, 1, 1]);
  });

  it('splits minutes into 15-minute blocks that add up exactly', () => {
    expect(splitMinutes(75, 2)).toEqual([45, 30]);
    expect(splitMinutes(240, 3)).toEqual([90, 75, 75]);
  });
});
