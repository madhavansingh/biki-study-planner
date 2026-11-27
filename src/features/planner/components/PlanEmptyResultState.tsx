import { CalendarX } from 'lucide-react';

import { IconTile } from '@/components/ui/IconTile';
import { StatePanel } from '@/components/ui/StatePanel';

/**
 * Successful response with zero sessions (SM-07). Explains the outcome without success styling
 * and without inventing sessions.
 */
export function PlanEmptyResultState() {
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
      <p>The planner answered, but there were no study days that fit these settings.</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        <li>Choose an exam date further away to get more study days.</li>
        <li>Increase your study time per day.</li>
      </ul>
    </StatePanel>
  );
}
