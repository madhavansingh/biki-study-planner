import { Check, RefreshCw, Undo2 } from 'lucide-react';

import { RetryCountdown } from '@/components/ui/RetryCountdown';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';

import type { CompletionRequestState } from '../types/view';

interface SessionCompletionControlProps {
  /** Confirmed completion state (from the plan, never from the pending request). */
  readonly completed: boolean;
  readonly request: CompletionRequestState;
  /** e.g. "Core methods practice, Mathematics, Tue 8 Dec, 5:00 pm". */
  readonly sessionDescription: string;
  /** Omitted → disabled (e.g. while a new plan is being generated). */
  readonly onRequest?: ((completed: boolean) => void) | undefined;
}

/**
 * Per-session action (R-CTRL-07): a real button labelled with what it does. After a failed save
 * it becomes "Try again" for the same change (bounded, Retry-After aware); while saving it is
 * disabled and busy. Secondary styling: Generate plan stays the only solid primary action.
 */
export function SessionCompletionControl({
  completed,
  request,
  sessionDescription,
  onRequest,
}: SessionCompletionControlProps) {
  const saving = request.status === 'saving';
  const failed = request.status === 'failed' ? request : null;
  const retryState = failed?.availability.status;
  const blocked =
    retryState === 'waiting' || retryState === 'exhausted' || retryState === 'offline';
  const disabled = saving || blocked || !onRequest;
  const action = completed ? 'Mark incomplete' : 'Mark complete';
  const label =
    failed && retryState === 'available' ? `Try again: ${action.toLowerCase()}` : action;

  return (
    <button
      type="button"
      disabled={disabled}
      aria-busy={saving || undefined}
      aria-label={`${label}: ${sessionDescription}`}
      onClick={() => {
        onRequest?.(!completed);
      }}
      className={cn(
        'inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-3.5 text-sm font-bold sm:h-9',
        'transition-[background-color,border-color,color,transform] duration-150 ease-out active:translate-y-px',
        'disabled:cursor-not-allowed disabled:active:translate-y-0',
        completed
          ? 'border-transparent bg-transparent text-muted hover:bg-off-white hover:text-ink'
          : 'border-control-border bg-white text-ink hover:border-green hover:text-green',
        disabled && !saving && 'opacity-60',
      )}
    >
      {saving ? (
        <Spinner className="size-4" />
      ) : failed ? (
        <RefreshCw aria-hidden="true" className="size-4" />
      ) : completed ? (
        <Undo2 aria-hidden="true" className="size-4" />
      ) : (
        <Check aria-hidden="true" className="size-4" strokeWidth={3} />
      )}
      {saving ? (
        request.attempt > 1 ? (
          'Retrying…'
        ) : (
          'Saving…'
        )
      ) : failed?.availability.status === 'waiting' ? (
        <>
          Try again in <RetryCountdown until={failed.availability.until} />
        </>
      ) : failed && retryState === 'available' ? (
        'Try again'
      ) : (
        action
      )}
    </button>
  );
}
