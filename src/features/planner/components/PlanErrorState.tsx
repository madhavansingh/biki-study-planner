import { RefreshCw, TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';
import { StatePanel } from '@/components/ui/StatePanel';

interface PlanErrorStateProps {
  readonly title: string;
  readonly message: string;
  /** Omitted → Retry is shown disabled (not connected yet). Bounded retry arrives in Prompt 6. */
  readonly onRetry?: (() => void) | undefined;
}

/** Failure presentation (SM-10/12): explains what happened and keeps the learner's input. */
export function PlanErrorState({ title, message, onRetry }: PlanErrorStateProps) {
  return (
    <StatePanel
      role="alert"
      tone="danger"
      title={title}
      icon={
        <IconTile className="bg-white text-danger">
          <TriangleAlert className="size-5" />
        </IconTile>
      }
      actions={
        <Button
          variant="secondary"
          onClick={onRetry}
          disabled={!onRetry}
          icon={<RefreshCw aria-hidden="true" className="size-4" />}
        >
          Retry
        </Button>
      }
    >
      <p>{message}</p>
      <p className="mt-1 text-sm">Your settings and any previous plan are kept.</p>
    </StatePanel>
  );
}
