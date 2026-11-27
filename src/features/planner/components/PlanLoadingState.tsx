import { Skeleton } from '@/components/ui/Skeleton';
import { Spinner } from '@/components/ui/Spinner';

/** Generating / slow response (SM-05). Inputs stay editable in the configuration panel. */
export function PlanLoadingState() {
  return (
    <div className="flex flex-col gap-6">
      <p role="status" className="flex items-center gap-2 text-base font-semibold text-blue">
        <Spinner />
        Generating your plan…
      </p>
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
