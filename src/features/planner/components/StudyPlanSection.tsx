import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

import type { SessionId } from '../types/planner';
import type { PlanAreaView, PlanDisplay } from '../types/view';
import { describePlanError } from '../utils/apiErrorCopy';
import { DayGroup } from './DayGroup';
import { PlanContextBar } from './PlanContextBar';
import { PlanEmptyResultState } from './PlanEmptyResultState';
import { PlanEmptyState } from './PlanEmptyState';
import { PlanLoadingState } from './PlanLoadingState';
import { PlanRecoveryPanel } from './PlanRecoveryPanel';

interface StudyPlanSectionProps {
  readonly view: PlanAreaView;
  readonly notice?: string | null;
  readonly onStart?: (() => void) | undefined;
  readonly onRetry?: () => void;
  readonly onStartFresh?: () => void;
  readonly onSessionCompletedChange?: (sessionId: SessionId, completed: boolean) => void;
  /** Latest completion result, announced politely to assistive technology. */
  readonly announcement?: string;
}

/**
 * Plan area (R-FEAT-02): at most one activity message (loading, failure with recovery, or empty
 * result) above the last confirmed plan, which stays visible until a valid replacement arrives.
 */
export function StudyPlanSection({
  view,
  notice = null,
  onStart,
  onRetry = noop,
  onStartFresh,
  onSessionCompletedChange,
  announcement = '',
}: StudyPlanSectionProps) {
  const { activity, plan } = view;
  const isLoading = activity.kind === 'loading';
  return (
    <Card as="section" aria-labelledby="plan-title" aria-busy={isLoading} className="p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="plan-title" className="text-lg font-bold tracking-tight text-ink">
          Your study week
        </h2>
        {plan ? <ScheduleLabel plan={plan} /> : null}
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="mt-4 flex flex-col gap-5">
        {notice && activity.kind !== 'loading' ? (
          <p
            role="status"
            className="rounded-lg bg-warning-soft px-3.5 py-2.5 text-sm font-medium text-warning-ink"
          >
            {notice}
          </p>
        ) : null}
        {activity.kind === 'loading' ? (
          <PlanLoadingState label={activity.label} compact={plan !== null} />
        ) : null}
        {activity.kind === 'failed' ? (
          <PlanRecoveryPanel
            copy={describePlanError(activity.error, activity.during, plan !== null)}
            availability={activity.availability}
            tone={
              activity.error.kind === 'offline' || activity.error.kind === 'rateLimited'
                ? 'warning'
                : 'danger'
            }
            onRetry={onRetry}
            onStartFresh={activity.error.kind === 'conflict' ? onStartFresh : undefined}
          />
        ) : null}
        {activity.kind === 'emptyResult' ? (
          <PlanEmptyResultState note={activity.note} hasPreviousPlan={plan !== null} />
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

function noop() {
  // Retry is wired by the workspace; the default keeps the component usable in isolation.
}

function ScheduleLabel({ plan }: { readonly plan: PlanDisplay }) {
  const adjustable = plan.replanning.mode === 'adjustable';
  return (
    <p
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold',
        adjustable ? 'bg-sky text-blue' : 'bg-track text-muted',
      )}
    >
      {adjustable ? 'Adjustable schedule' : 'Fixed schedule'}
    </p>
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
  return (
    <div
      className={cn('flex flex-col gap-5 transition-opacity duration-200', dimmed && 'opacity-60')}
    >
      <div className="flex flex-col gap-2">
        {isPrevious ? (
          <p className="text-eyebrow text-muted uppercase">Previous confirmed plan</p>
        ) : null}
        <PlanContextBar input={plan.input} />
        <p className="text-sm text-muted">{plan.replanning.note}</p>
      </div>
      <div className="flex flex-col gap-6">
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
