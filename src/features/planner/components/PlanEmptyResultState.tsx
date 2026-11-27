import { CalendarX } from 'lucide-react';

import { IconTile } from '@/components/ui/IconTile';
import { StatePanel } from '@/components/ui/StatePanel';

interface PlanEmptyResultStateProps {
  readonly note: string;
  readonly hasPreviousPlan: boolean;
}

/**
 * Successful response with zero sessions (SM-07). Explains the outcome without success styling
 * and without inventing sessions; a previous confirmed plan is kept (DECISIONS D-15).
 */
export function PlanEmptyResultState({ note, hasPreviousPlan }: PlanEmptyResultStateProps) {
  return (
    <StatePanel
      role="status"
      title="No sessions could be scheduled"
      icon={
        <IconTile className="bg-white text-muted">
          <CalendarX className="size-5" />
        </IconTile>
      }
    >
      <p>The planner answered, but returned no study sessions for these settings. {note}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        <li>Choose an exam date further away to get more study days.</li>
        <li>Check that your exam is not tomorrow: study days are the days before it.</li>
      </ul>
      {hasPreviousPlan ? (
        <p className="mt-2 text-sm font-semibold">Your previous plan below is still in place.</p>
      ) : null}
    </StatePanel>
  );
}
