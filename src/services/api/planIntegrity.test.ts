import { VALID_PLAN, session } from '@/test/fixtures/plans';
import { toIsoDate } from '@/lib/calendarDate';
import { toIsoDateTime } from '@/lib/brands';

import { checkPlanIntegrity } from './planIntegrity';

const codes = (plan: Parameters<typeof checkPlanIntegrity>[0]) =>
  checkPlanIntegrity(plan).map((issue) => issue.code);

describe('checkPlanIntegrity', () => {
  it('accepts a plan that follows every rule', () => {
    expect(checkPlanIntegrity(VALID_PLAN)).toEqual([]);
  });

  it('accepts a valid plan with zero sessions', () => {
    expect(checkPlanIntegrity({ ...VALID_PLAN, studyDays: [], sessions: [] })).toEqual([]);
  });

  it('rejects duplicate session ids', () => {
    const [first] = VALID_PLAN.sessions;
    if (!first) throw new Error('fixture');
    expect(codes({ ...VALID_PLAN, sessions: [...VALID_PLAN.sessions, first] })).toContain(
      'duplicateSessionId',
    );
  });

  it('rejects overlapping sessions', () => {
    const overlapping = session({
      id: 'plan_0001-s09',
      startsAt: toIsoDateTime('2026-12-08T17:30:00+05:30'),
      endsAt: toIsoDateTime('2026-12-08T17:45:00+05:30'),
      durationMinutes: 15,
    });
    expect(codes({ ...VALID_PLAN, sessions: [...VALID_PLAN.sessions, overlapping] })).toContain(
      'overlappingSessions',
    );
  });

  it('rejects a day whose total exceeds the daily capacity', () => {
    const extra = session({
      id: 'plan_0001-s09',
      startsAt: toIsoDateTime('2026-12-09T19:00:00+05:30'),
      endsAt: toIsoDateTime('2026-12-09T19:30:00+05:30'),
      durationMinutes: 30,
    });
    const issues = checkPlanIntegrity({ ...VALID_PLAN, sessions: [...VALID_PLAN.sessions, extra] });
    expect(issues.map((i) => i.code)).toContain('overCapacity');
    expect(issues.find((i) => i.code === 'overCapacity')?.message).toMatch(/120 min.*90/);
  });

  it('rejects a declared duration that does not match the timestamps', () => {
    const wrong = session({ id: 'plan_0001-s01', durationMinutes: 50 });
    expect(codes({ ...VALID_PLAN, sessions: [wrong] })).toContain('durationMismatch');
  });

  it('rejects an end before the start', () => {
    const backwards = session({
      id: 'plan_0001-s01',
      endsAt: toIsoDateTime('2026-12-08T16:15:00+05:30'),
    });
    expect(codes({ ...VALID_PLAN, sessions: [backwards] })).toContain('invalidTimestamp');
  });

  it('rejects sessions on or after the exam date', () => {
    const onExamDay = session({
      id: 'plan_0001-s09',
      startsAt: toIsoDateTime('2026-12-11T09:00:00+05:30'),
      endsAt: toIsoDateTime('2026-12-11T09:45:00+05:30'),
    });
    expect(
      codes({
        ...VALID_PLAN,
        studyDays: [...VALID_PLAN.studyDays, toIsoDate('2026-12-11')],
        sessions: [...VALID_PLAN.sessions, onExamDay],
      }),
    ).toContain('outOfWindow');
  });

  it('rejects a session on a day that is not a listed study day', () => {
    const stray = session({
      id: 'plan_0001-s09',
      startsAt: toIsoDateTime('2026-12-10T17:00:00+05:30'),
      endsAt: toIsoDateTime('2026-12-10T17:45:00+05:30'),
    });
    expect(codes({ ...VALID_PLAN, sessions: [...VALID_PLAN.sessions, stray] })).toContain(
      'outOfWindow',
    );
  });

  it('rejects more than seven study days and more than twelve sessions', () => {
    const days = Array.from({ length: 8 }, (_, i) => toIsoDate(`2026-12-0${String(i + 1)}`));
    expect(codes({ ...VALID_PLAN, studyDays: days })).toContain('tooManyStudyDays');

    const many = Array.from({ length: 13 }, (_, i) => session({ id: `plan_0001-x${String(i)}` }));
    expect(codes({ ...VALID_PLAN, sessions: many })).toContain('tooManySessions');
  });

  it('rejects a subject the learner did not select', () => {
    const history = session({ id: 'plan_0001-s01', subject: 'History' });
    expect(codes({ ...VALID_PLAN, sessions: [history] })).toContain('unselectedSubject');
  });

  it('rejects a schedule mode that contradicts the switch', () => {
    expect(
      codes({ ...VALID_PLAN, replanning: { ...VALID_PLAN.replanning, mode: 'adjustable' } }),
    ).toContain('scheduleMismatch');
    const catchUp = session({ id: 'plan_0001-s01', kind: 'catchUp' });
    expect(codes({ ...VALID_PLAN, sessions: [catchUp] })).toContain('scheduleMismatch');
  });
});
