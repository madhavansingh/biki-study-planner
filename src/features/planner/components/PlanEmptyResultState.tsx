import { CalendarX } from 'lucide-react';

interface PlanEmptyResultStateProps {
  readonly note: string;
  readonly hasPreviousPlan: boolean;
}

/**
 * Successful response with zero sessions (SM-07): a neutral status, not success and not an error.
 * A previous confirmed plan stays in place (DECISIONS D-15).
 */
export function PlanEmptyResultState({ note, hasPreviousPlan }: PlanEmptyResultStateProps) {
  return (
    <div
      role="status"
      className="flex gap-3 rounded-xl border-l-4 border-control-border bg-off-white px-4 py-4 sm:px-5"
    >
      <CalendarX aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted" />
      <div className="text-sm text-ink">
        <p className="text-base font-bold">No sessions could be scheduled</p>
        <p className="mt-1">
          The planner answered, but returned no study sessions for these settings. {note}
        </p>
        <p className="mt-1 text-muted">
          Study days are the days before your exam, so choose an exam date further away.
        </p>
        {hasPreviousPlan ? (
          <p className="mt-1 font-semibold">Your previous plan below is still in place.</p>
        ) : null}
      </div>
    </div>
  );
}
