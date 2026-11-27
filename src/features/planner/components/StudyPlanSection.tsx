import { Card } from '@/components/ui/Card';

import type { PlanAreaView } from '../types/view';
import { DayGroup } from './DayGroup';
import { DesignPreviewNotice } from './DesignPreviewNotice';
import { PlanContextBar } from './PlanContextBar';
import { PlanEmptyResultState } from './PlanEmptyResultState';
import { PlanEmptyState } from './PlanEmptyState';
import { PlanErrorState } from './PlanErrorState';
import { PlanLoadingState } from './PlanLoadingState';

interface StudyPlanSectionProps {
  readonly view: PlanAreaView;
  readonly onStart?: (() => void) | undefined;
  readonly onRetry?: (() => void) | undefined;
}

/** Plan area (R-FEAT-02). Renders exactly one presentation state from `view`. */
export function StudyPlanSection({ view, onStart, onRetry }: StudyPlanSectionProps) {
  return (
    <Card
      as="section"
      aria-labelledby="plan-title"
      aria-busy={view.kind === 'loading'}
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

      <div className="mt-5 flex flex-col gap-6">
        <PlanBody view={view} onStart={onStart} onRetry={onRetry} />
      </div>
    </Card>
  );
}

function PlanBody({ view, onStart, onRetry }: StudyPlanSectionProps) {
  switch (view.kind) {
    case 'noPlan':
      return <PlanEmptyState onStart={onStart} />;
    case 'loading':
      return <PlanLoadingState />;
    case 'error':
      return <PlanErrorState title={view.title} message={view.message} onRetry={onRetry} />;
    case 'emptyResult':
      return (
        <>
          <PlanContextBar context={view.context} />
          <PlanEmptyResultState />
        </>
      );
    case 'plan':
      return (
        <>
          {view.source === 'designPreview' ? <DesignPreviewNotice /> : null}
          <PlanContextBar context={view.context} />
          <p className="text-sm text-muted">{view.replanningNote}</p>
          <div className="flex flex-col gap-7">
            {view.days.map((day) => (
              <DayGroup key={day.date} day={day} dailyCapacityMinutes={view.context.dailyMinutes} />
            ))}
          </div>
        </>
      );
  }
}
