import { Check, Undo2 } from 'lucide-react';

import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';

interface SessionCompletionControlProps {
  /** Confirmed completion state (from the plan, never from the pending request). */
  readonly completed: boolean;
  readonly saving: boolean;
  /** e.g. "Core methods practice, Mathematics, Tue 8 Dec, 5:00 pm". */
  readonly sessionDescription: string;
  /** Omitted → shown disabled (e.g. while a new plan is being generated). */
  readonly onRequest?: ((completed: boolean) => void) | undefined;
}

/**
 * Per-session completed/incomplete action (R-CTRL-07): a real button, so Enter and Space work.
 * Its label names the action it performs ("Mark complete" / "Mark incomplete"); the confirmed
 * status is shown separately on the card. Disabled while that session's request is pending.
 */
export function SessionCompletionControl({
  completed,
  saving,
  sessionDescription,
  onRequest,
}: SessionCompletionControlProps) {
  const disabled = saving || !onRequest;
  const action = completed ? 'Mark incomplete' : 'Mark complete';
  return (
    <button
      type="button"
      disabled={disabled}
      aria-busy={saving || undefined}
      aria-label={`${action}: ${sessionDescription}`}
      onClick={() => {
        onRequest?.(!completed);
      }}
      className={cn(
        'inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors sm:h-9',
        'disabled:cursor-not-allowed',
        completed
          ? 'border-control-border bg-white text-ink hover:bg-off-white'
          : 'border-green bg-green text-white hover:bg-green/90',
        disabled && !saving && 'opacity-60',
      )}
    >
      {saving ? (
        <Spinner className="size-4" />
      ) : completed ? (
        <Undo2 aria-hidden="true" className="size-4" />
      ) : (
        <Check aria-hidden="true" className="size-4" strokeWidth={3} />
      )}
      {saving ? 'Saving…' : action}
    </button>
  );
}
