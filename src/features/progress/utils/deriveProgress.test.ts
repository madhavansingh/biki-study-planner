import { VALID_PLAN } from '@/test/fixtures/plans';

import { deriveProgress } from './deriveProgress';

describe('deriveProgress', () => {
  it('reports an empty plan as empty, not as zero progress', () => {
    expect(deriveProgress([])).toEqual({ status: 'empty' });
  });

  it('derives planned, completed and remaining minutes from the sessions', () => {
    const sessions = VALID_PLAN.sessions.map((s, i) => (i === 0 ? { ...s, completed: true } : s));
    expect(deriveProgress(sessions)).toEqual({
      status: 'ready',
      plannedMinutes: 180,
      completedMinutes: 45,
      remainingMinutes: 135,
      completedSessions: 1,
      totalSessions: 3,
    });
  });
});
