import { Skeleton } from '@/components/ui/Skeleton';
import { Spinner } from '@/components/ui/Spinner';

interface PlanLoadingStateProps {
  readonly label: string;
  /** With a previous plan on screen, show only the status line (no skeleton). */
  readonly compact?: boolean;
}

/** Generating / slow response (SM-05). Inputs stay editable in the configuration panel. */
export function PlanLoadingState({ label, compact = false }: PlanLoadingStateProps) {
  const status = (
    <p role="status" className="flex items-center gap-2 text-base font-semibold text-blue">
      <Spinner />
      {label}
    </p>
  );
  if (compact) return status;
  return (
    <div className="flex flex-col gap-6">
      {status}
      {[0, 1].map((group) => (
        <div key={group} className="flex flex-col gap-3">
          <Skeleton className="h-5 w-32" />
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-36" />
            <Skeleton className="h-36" />
          </div>
        </div>
      ))}
    </div>
  );
}
