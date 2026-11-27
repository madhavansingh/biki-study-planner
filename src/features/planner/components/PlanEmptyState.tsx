import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/Button';

interface PlanEmptyStateProps {
  /** Moves focus to the first configuration field. */
  readonly onStart?: (() => void) | undefined;
}

const STEPS = [
  'Pick your exam date',
  'Set how long you can study each day',
  'Choose your subjects, then generate your plan',
] as const;

/** First visit / no plan (SM-01): a short explanation and one clear next action. */
export function PlanEmptyState({ onStart }: PlanEmptyStateProps) {
  return (
    <div className="flex flex-col gap-4 py-2 sm:py-4">
      <div>
        <h3 className="text-lg font-bold tracking-tight text-ink">No study plan yet</h3>
        <p className="mt-1 max-w-md text-[15px] text-muted">
          Your sessions will appear here, grouped by day, once you generate a plan.
        </p>
      </div>
      <ol className="flex flex-col gap-2">
        {STEPS.map((step, index) => (
          <li key={step} className="flex items-center gap-3 text-sm text-ink">
            <span
              aria-hidden="true"
              className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-sky text-xs font-bold text-blue"
            >
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      {onStart ? (
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={onStart}
          icon={<ArrowRight aria-hidden="true" className="size-4" />}
        >
          Start with your exam date
        </Button>
      ) : null}
    </div>
  );
}
