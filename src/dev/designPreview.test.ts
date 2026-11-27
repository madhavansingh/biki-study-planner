import { PLAN_LIMITS } from '@/features/planner/constants';

import { PREVIEW_CONTEXT, buildPreviewDays, summarisePreview } from './designPreview';

describe('design preview data', () => {
  const days = buildPreviewDays('partial');
  const sessions = days.flatMap((day) => day.sessions.map(({ session }) => session));

  it('stays within the assessment limits (≤7 days, ≤12 sessions)', () => {
    expect(days.length).toBeLessThanOrEqual(PLAN_LIMITS.maxStudyDays);
    expect(sessions.length).toBeLessThanOrEqual(PLAN_LIMITS.maxSessions);
  });

  it('has unique session ids, no overlaps and no day above capacity', () => {
    expect(new Set(sessions.map((s) => s.id)).size).toBe(sessions.length);
    for (const day of days) {
      const ordered = day.sessions
        .map(({ session }) => session)
        .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
      const total = ordered.reduce((sum, s) => sum + s.durationMinutes, 0);
      expect(total).toBeLessThanOrEqual(PREVIEW_CONTEXT.dailyMinutes);
      ordered.slice(1).forEach((session, i) => {
        const previous = ordered[i];
        if (!previous) throw new Error('unreachable');
        const previousEnd = Date.parse(previous.startsAt) + previous.durationMinutes * 60_000;
        expect(Date.parse(session.startsAt)).toBeGreaterThanOrEqual(previousEnd);
      });
    }
  });

  it('derives preview totals from the same sessions it renders', () => {
    expect(summarisePreview(days)).toEqual({
      status: 'ready',
      plannedMinutes: 435,
      completedMinutes: 165,
      remainingMinutes: 270,
      completedSessions: 4,
      totalSessions: 10,
      isPreview: true,
    });
  });
});
