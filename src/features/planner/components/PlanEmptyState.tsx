import { ArrowRight, CalendarDays } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';

interface PlanEmptyStateProps {
  /** Moves focus to the first configuration field (a real action, not a fake generate). */
  readonly onStart?: (() => void) | undefined;
}

const STEPS = [
  'Pick your exam date',
  'Set how long you can study each day',
  'Choose your subjects, then generate your plan',
] as const;

/** First visit / no plan (SM-01): helpful empty state and a clear next action. */
export function PlanEmptyState({ onStart }: PlanEmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-2 py-8 text-center sm:py-12">
      <IconTile size="lg">
        <CalendarDays className="size-6" />
      </IconTile>
      <h3 className="mt-4 text-xl font-bold tracking-tight text-ink">No study plan yet</h3>
      <p className="mt-2 max-w-md text-base text-muted">
        Tell us about your exam and the time you have. Your week of study sessions will appear here.
      </p>
      <ol className="mt-6 flex w-full max-w-md flex-col gap-2 text-left">
        {STEPS.map((step, index) => (
          <li
            key={step}
            className="flex items-center gap-3 rounded-xl border border-border bg-off-white px-4 py-3"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-sm font-extrabold text-blue ring-1 ring-border"
            >
              {index + 1}
            </span>
            <span className="text-sm font-semibold text-ink">{step}</span>
          </li>
        ))}
      </ol>
      {onStart ? (
        <Button
          variant="secondary"
          className="mt-6"
          onClick={onStart}
          icon={<ArrowRight aria-hidden="true" className="size-4" />}
        >
          Start with your exam date
        </Button>
      ) : null}
    </div>
  );
}
