import type { StudySession } from '@/features/planner/types/planner';

import type { ProgressView } from '../types/progress';

/**
 * Progress from one canonical, confirmed session collection (assessment p.3, R-PROG-01..03).
 * Nothing is stored or incremented: every figure is recomputed from the sessions, so a
 * completion contributes its minutes exactly once and a reversal removes exactly that amount.
 *
 * - planned    = Σ duration of all sessions
 * - completed  = Σ duration of sessions with `completed === true`
 * - remaining  = max(0, planned − completed)
 * - percent    = round(completed / planned × 100), 0 when planned is 0
 *
 * Sessions are de-duplicated by id defensively (validated plans already have unique ids).
 */
export function deriveProgress(sessions: readonly StudySession[]): ProgressView {
  const unique = [...new Map(sessions.map((s) => [s.id, s])).values()];
  if (unique.length === 0) return { status: 'empty' };

  const plannedMinutes = unique.reduce((sum, s) => sum + s.durationMinutes, 0);
  const completed = unique.filter((s) => s.completed);
  const completedMinutes = completed.reduce((sum, s) => sum + s.durationMinutes, 0);

  return {
    status: 'ready',
    plannedMinutes,
    completedMinutes,
    remainingMinutes: Math.max(0, plannedMinutes - completedMinutes),
    completedSessions: completed.length,
    totalSessions: unique.length,
    percentComplete:
      plannedMinutes > 0 ? Math.min(100, Math.round((completedMinutes / plannedMinutes) * 100)) : 0,
  };
}
