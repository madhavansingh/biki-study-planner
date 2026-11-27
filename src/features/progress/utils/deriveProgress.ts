import type { StudySession } from '@/features/planner/types/planner';

import type { ProgressView } from '../types/progress';

/**
 * Progress from the canonical session list only (assessment p.3, R-PROG-02): no stored counters.
 * A completed session contributes its minutes exactly once.
 */
export function deriveProgress(sessions: readonly StudySession[]): ProgressView {
  if (sessions.length === 0) return { status: 'empty' };
  const plannedMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const completed = sessions.filter((s) => s.completed);
  const completedMinutes = completed.reduce((sum, s) => sum + s.durationMinutes, 0);
  return {
    status: 'ready',
    plannedMinutes,
    completedMinutes,
    remainingMinutes: plannedMinutes - completedMinutes,
    completedSessions: completed.length,
    totalSessions: sessions.length,
  };
}
