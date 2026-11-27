import { istDateOf } from '@/lib/istTime';

import type { StudyPlan } from '../types/planner';
import type { DayPlanView, PlanDisplay } from '../types/view';

/**
 * Groups a validated plan's sessions under its study days (IST), in time order. Display data is
 * derived from the `StudyPlan` itself; nothing is maintained separately.
 */
export function toPlanDisplay(plan: StudyPlan): PlanDisplay {
  const days: readonly DayPlanView[] = plan.studyDays
    .map((date) => ({
      date,
      sessions: plan.sessions
        .filter((session) => istDateOf(session.startsAt) === date)
        .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
        .map((session) => ({ session, syncStatus: 'synced' as const })),
    }))
    .filter((day) => day.sessions.length > 0);
  return {
    planId: plan.planId,
    input: plan.input,
    replanning: plan.replanning,
    generatedAt: plan.generatedAt,
    days,
  };
}
