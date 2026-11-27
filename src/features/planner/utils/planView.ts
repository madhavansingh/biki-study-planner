import { istDateOf } from '@/lib/istTime';

import type { SessionId, StudyPlan } from '../types/planner';
import type { CompletionRequestState, DayPlanView, PlanDisplay } from '../types/view';

const IDLE: CompletionRequestState = { status: 'idle' };

/**
 * Groups a validated plan's sessions under its study days (IST), in time order. Display data is
 * derived from the `StudyPlan` itself; nothing is maintained separately.
 */
export function toPlanDisplay(
  plan: StudyPlan,
  requests: ReadonlyMap<SessionId, CompletionRequestState> = new Map(),
): PlanDisplay {
  const days: readonly DayPlanView[] = plan.studyDays
    .map((date) => ({
      date,
      sessions: plan.sessions
        .filter((session) => istDateOf(session.startsAt) === date)
        .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
        .map((session) => {
          const request = requests.get(session.id) ?? IDLE;
          return {
            session,
            request,
            syncStatus: request.status === 'saving' ? ('saving' as const) : ('synced' as const),
          };
        }),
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
