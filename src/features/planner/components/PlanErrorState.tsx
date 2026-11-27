import { RefreshCw, TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';
import { StatePanel } from '@/components/ui/StatePanel';

interface PlanErrorStateProps {
  readonly title: string;
  readonly message: string;
  readonly hasPreviousPlan: boolean;
  /** Bounded retry arrives in Prompt 6; until then the learner re-sends with Generate plan. */
  readonly onRetry?: (() => void) | undefined;
}

/** Failure presentation (SM-10/12): explains what happened and what was kept. */
export function PlanErrorState({ title, message, hasPreviousPlan, onRetry }: PlanErrorStateProps) {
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
        onRetry ? (
          <Button
            variant="secondary"
            onClick={onRetry}
            icon={<RefreshCw aria-hidden="true" className="size-4" />}
          >
            Retry
          </Button>
        ) : null
      }
    >
      <p>{message}</p>
      <p className="mt-1 text-sm">
        {hasPreviousPlan
          ? 'Your settings and your previous plan are unchanged.'
          : 'Your settings are unchanged.'}{' '}
        {onRetry ? null : 'Press Generate plan to try again.'}
      </p>
    </StatePanel>
  );
}
