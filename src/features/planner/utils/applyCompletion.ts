import type { SessionCompletionResult, StudyPlan } from '../types/planner';

/**
 * Merges a server-confirmed completion into the confirmed plan (pure, immutable). The session and
 * plan version come from the authoritative response; nothing is incremented locally. A result for
 * another plan, an unknown session, or an older session version leaves the plan unchanged.
 */
export function applyCompletion(plan: StudyPlan, result: SessionCompletionResult): StudyPlan {
  if (result.planId !== plan.planId) return plan;
  const current = plan.sessions.find((s) => s.id === result.session.id);
  if (!current || result.session.version < current.version) return plan;
  return {
    ...plan,
    version: Math.max(plan.version, result.planVersion),
    sessions: plan.sessions.map((s) => (s.id === result.session.id ? result.session : s)),
  };
}
