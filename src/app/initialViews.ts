import type { PlanAreaView } from '@/features/planner/types/view';
import type { ProgressView } from '@/features/progress/types/progress';

/** What a learner sees before any plan exists (SM-01, PS-01). */
export const FIRST_VISIT_PLAN_VIEW: PlanAreaView = { kind: 'noPlan' };
export const FIRST_VISIT_PROGRESS_VIEW: ProgressView = { status: 'noPlan' };
