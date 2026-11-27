import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

import type { SessionId } from '../types/planner';
import type { PlanAreaView, PlanDisplay } from '../types/view';
import { describePlanError } from '../utils/apiErrorCopy';
import { DayGroup } from './DayGroup';
import { PlanContextBar } from './PlanContextBar';
import { PlanEmptyResultState } from './PlanEmptyResultState';
import { PlanEmptyState } from './PlanEmptyState';
import { PlanErrorState } from './PlanErrorState';
import { PlanLoadingState } from './PlanLoadingState';

interface StudyPlanSectionProps {
  readonly view: PlanAreaView;
  readonly onStart?: (() => void) | undefined;
  readonly onSessionCompletedChange?: (sessionId: SessionId, completed: boolean) => void;
  /** Latest completion result, announced politely to assistive technology. */
  readonly announcement?: string;
}

/**
 * Plan area (R-FEAT-02): the current activity (loading, failure, empty result) above the last
 * confirmed plan, which stays visible until a valid replacement arrives.
 */
export function StudyPlanSection({
  view,
  onStart,
  onSessionCompletedChange,
  announcement = '',
}: StudyPlanSectionProps) {
  const { activity, plan } = view;
  const isLoading = activity.kind === 'loading';
  return (
    <Card
      as="section"
      aria-labelledby="plan-title"
      aria-busy={isLoading}
      className="p-5 sm:p-6 lg:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-eyebrow text-muted uppercase">Study plan</p>
          <h2 id="plan-title" className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
            Your study week
          </h2>
        </div>
        <p className="text-sm text-muted">Times in IST (Asia/Kolkata)</p>
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="mt-5 flex flex-col gap-6">
        {activity.kind === 'loading' ? (
          <PlanLoadingState label={activity.label} compact={plan !== null} />
        ) : null}
        {activity.kind === 'failed' ? (
          <PlanErrorState
            {...describePlanError(activity.error, activity.during)}
            hasPreviousPlan={plan !== null}
          />
        ) : null}
        {activity.kind === 'emptyResult' ? (
          <>
            <PlanContextBar input={activity.input} />
            <PlanEmptyResultState note={activity.note} hasPreviousPlan={plan !== null} />
          </>
        ) : null}
        {plan ? (
          <ConfirmedPlan
            plan={plan}
            isPrevious={activity.kind !== 'idle'}
            dimmed={isLoading}
            onSessionCompletedChange={isLoading ? undefined : onSessionCompletedChange}
          />
        ) : activity.kind === 'idle' ? (
          <PlanEmptyState onStart={onStart} />
        ) : null}
      </div>
    </Card>
  );
}

interface ConfirmedPlanProps {
  readonly plan: PlanDisplay;
  readonly isPrevious: boolean;
  readonly dimmed: boolean;
  readonly onSessionCompletedChange?:
    ((sessionId: SessionId, completed: boolean) => void) | undefined;
}

function ConfirmedPlan({ plan, isPrevious, dimmed, onSessionCompletedChange }: ConfirmedPlanProps) {
  const adjustable = plan.replanning.mode === 'adjustable';
  return (
    <div className={cn('flex flex-col gap-5 transition-opacity', dimmed && 'opacity-60')}>
      {isPrevious ? (
        <p className="text-eyebrow text-muted uppercase">Previous confirmed plan</p>
      ) : null}
      <PlanContextBar input={plan.input} />
      <div className="flex flex-col gap-2 rounded-xl border border-border bg-off-white p-4 sm:flex-row sm:items-start">
        <Badge tone={adjustable ? 'info' : 'neutral'} className="self-start">
          {adjustable ? 'Adjustable schedule' : 'Fixed schedule'}
        </Badge>
        <p className="text-sm text-ink">{plan.replanning.note}</p>
      </div>
      <p className="text-sm text-muted">
        Mark each session complete when you finish it. Changes count only after they are saved.
      </p>
      <div className="flex flex-col gap-7">
        {plan.days.map((day) => (
          <DayGroup
            key={day.date}
            day={day}
            dailyCapacityMinutes={plan.input.dailyMinutes}
            onSessionCompletedChange={onSessionCompletedChange}
          />
        ))}
      </div>
    </div>
  );
}
