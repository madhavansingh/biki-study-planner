import { Skeleton } from '@/components/ui/Skeleton';
import { Spinner } from '@/components/ui/Spinner';

interface PlanLoadingStateProps {
  readonly label: string;
  /** With a previous plan on screen, show only the status line (no skeleton). */
  readonly compact?: boolean;
}

/** Generating, retrying or restoring (SM-05). Inputs stay editable. */
export function PlanLoadingState({ label, compact = false }: PlanLoadingStateProps) {
  const status = (
    <p role="status" className="flex items-center gap-2 text-sm font-semibold text-blue">
      <Spinner className="size-4" />
      {label}
    </p>
  );
  if (compact) return status;
  return (
    <div className="flex flex-col gap-4">
      {status}
      <div aria-hidden="true" className="flex flex-col gap-2">
        <Skeleton className="h-4 w-28" />
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-4 p-4">
              <Skeleton className="h-9 w-24" />
              <Skeleton className="h-9 flex-1" />
              <Skeleton className="hidden h-9 w-28 sm:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
