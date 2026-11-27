import { Check } from 'lucide-react';

import { cn } from '@/lib/cn';

interface SessionCompletionControlProps {
  readonly id: string;
  readonly completed: boolean;
  /** Full description for assistive technology, e.g. "Mathematics, Tue 8 Dec, 5:00 pm". */
  readonly sessionDescription: string;
  /** Omitted → the control is shown but disabled (design preview / not yet connected). */
  readonly onCompletedChange?: ((completed: boolean) => void) | undefined;
}

/**
 * Per-session completed/incomplete control (R-CTRL-07). A real checkbox, so it is keyboard
 * operable (Space) and announces its state; visible text and icon change with the state.
 */
export function SessionCompletionControl({
  id,
  completed,
  sessionDescription,
  onCompletedChange,
}: SessionCompletionControlProps) {
  const disabled = !onCompletedChange;
  return (
    <label
      htmlFor={id}
      className={cn(
        'relative inline-flex',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={completed}
        disabled={disabled}
        onChange={(event) => {
          onCompletedChange?.(event.target.checked);
        }}
        aria-label={`Mark ${sessionDescription} as complete`}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex h-9 items-center gap-2 rounded-full border pr-3.5 pl-1.5 text-sm font-bold transition-colors',
          'peer-focus-visible:focus-ring-peer',
          completed
            ? 'border-green/30 bg-mint text-green'
            : 'border-control-border bg-white text-ink',
          !disabled && !completed && 'hover:bg-off-white',
        )}
      >
        <span
          className={cn(
            'inline-flex size-6 items-center justify-center rounded-full border',
            completed ? 'border-green bg-green text-white' : 'border-control-border bg-white',
          )}
        >
          {completed ? <Check className="size-3.5" strokeWidth={3} /> : null}
        </span>
        {completed ? 'Completed' : 'Mark complete'}
      </span>
    </label>
  );
}
