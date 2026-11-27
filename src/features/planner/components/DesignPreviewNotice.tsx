import { Info } from 'lucide-react';

/** Labels illustrative data so it is never mistaken for a generated plan. */
export function DesignPreviewNotice() {
  return (
    <p className="flex items-start gap-2 rounded-xl border border-yellow/50 bg-warning-soft px-4 py-3 text-sm text-warning-ink">
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        <strong className="font-bold">Design preview.</strong> Illustrative sessions, not generated
        by the planner. Completion controls are inactive.
      </span>
    </p>
  );
}
