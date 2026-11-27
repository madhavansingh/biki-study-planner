import { VALID_PLAN, session } from '@/test/fixtures/plans';
import { toIsoDateTime } from '@/lib/brands';

import { deriveProgress } from './deriveProgress';

const at = (start: string, minutes: number, id: string, completed = false) =>
  session({
    id,
    completed,
    startsAt: toIsoDateTime(`2026-12-08T${start}:00+05:30`),
    endsAt: toIsoDateTime(
      new Date(Date.parse(`2026-12-08T${start}:00+05:30`) + minutes * 60_000).toISOString(),
    ),
    durationMinutes: minutes,
  });

describe('deriveProgress', () => {
  it('1. reports an empty session collection as empty, not as zero progress', () => {
    expect(deriveProgress([])).toEqual({ status: 'empty' });
  });

  it('2. one incomplete session: nothing completed, remaining = planned', () => {
    expect(deriveProgress([at('17:00', 45, 'a')])).toEqual({
      status: 'ready',
      plannedMinutes: 45,
      completedMinutes: 0,
      remainingMinutes: 45,
      completedSessions: 0,
      totalSessions: 1,
      percentComplete: 0,
    });
  });

  it('3. one completed session: everything completed', () => {
    expect(deriveProgress([at('17:00', 45, 'a', true)])).toMatchObject({
      completedMinutes: 45,
      remainingMinutes: 0,
      completedSessions: 1,
      percentComplete: 100,
    });
  });

  it('4–5. multiple completed sessions of different durations sum their own minutes', () => {
    const sessions = [at('17:00', 45, 'a', true), at('18:00', 30, 'b', true), at('19:00', 75, 'c')];
    expect(deriveProgress(sessions)).toMatchObject({
      plannedMinutes: 150,
      completedMinutes: 75,
      remainingMinutes: 75,
      completedSessions: 2,
      totalSessions: 3,
      percentComplete: 50,
    });
  });

  it('6. all sessions incomplete', () => {
    expect(deriveProgress(VALID_PLAN.sessions)).toMatchObject({
      plannedMinutes: 180,
      completedMinutes: 0,
      remainingMinutes: 180,
      completedSessions: 0,
      percentComplete: 0,
    });
  });

  it('7. some sessions completed (percentage by minutes, rounded)', () => {
    const sessions = VALID_PLAN.sessions.map((s, i) => (i === 0 ? { ...s, completed: true } : s));
    expect(deriveProgress(sessions)).toMatchObject({
      completedMinutes: 45,
      remainingMinutes: 135,
      completedSessions: 1,
      percentComplete: 25,
    });
  });

  it('8. all sessions completed', () => {
    const sessions = VALID_PLAN.sessions.map((s) => ({ ...s, completed: true }));
    expect(deriveProgress(sessions)).toMatchObject({
      completedMinutes: 180,
      remainingMinutes: 0,
      completedSessions: 3,
      totalSessions: 3,
      percentComplete: 100,
    });
  });

  it('9. zero planned minutes never divides by zero', () => {
    const zero = { ...at('17:00', 45, 'a', true), durationMinutes: 0 };
    expect(deriveProgress([zero])).toMatchObject({ plannedMinutes: 0, percentComplete: 0 });
  });

  it('10. remaining minutes are never negative', () => {
    const sessions = [at('17:00', 45, 'a', true), at('18:00', 30, 'b', true)];
    const result = deriveProgress(sessions);
    expect(result.status === 'ready' && result.remainingMinutes).toBe(0);
  });

  it('counts a session once even if it appears twice in the input', () => {
    const a = at('17:00', 45, 'a', true);
    expect(deriveProgress([a, a])).toMatchObject({
      plannedMinutes: 45,
      completedMinutes: 45,
      completedSessions: 1,
      totalSessions: 1,
    });
  });
});
