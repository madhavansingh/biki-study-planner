import { RefreshCw, WifiOff } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { RetryCountdown } from '@/components/ui/RetryCountdown';

import { MAX_RETRIES, type RetryAvailability } from '../services/retryPolicy';

interface RecoveryActionsProps {
  readonly availability: RetryAvailability;
  readonly onRetry: () => void;
  /** Shown instead of Retry for conflicts: re-send as a new operation. */
  readonly onStartFresh?: (() => void) | undefined;
  /** What to do when retrying is not offered (non-retryable errors). */
  readonly notRetryableHint: string;
  readonly retryLabel?: string;
  /** When rendered inside `role="alert"`, the parent renders the polite live region as a sibling. */
  readonly suppressLiveRegion?: boolean;
}

/**
 * The retry controls for one failed operation: Retry with retries left, a Retry-After countdown,
 * "waiting for connection", the stop after MAX_RETRIES, or guidance when retrying can't help.
 * A polite live region announces only the transitions (wait → available), not each second.
 */
export function RecoveryActions({
  availability,
  onRetry,
  onStartFresh,
  notRetryableHint,
  retryLabel = 'Retry',
  suppressLiveRegion = false,
}: RecoveryActionsProps) {
  const icon = <RefreshCw aria-hidden="true" className="size-4" />;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {onStartFresh ? (
          <Button variant="secondary" size="sm" icon={icon} onClick={onStartFresh}>
            Send as a new request
          </Button>
        ) : null}
        {!onStartFresh && availability.status === 'available' ? (
          <>
            <Button variant="secondary" size="sm" icon={icon} onClick={onRetry}>
              {retryLabel}
            </Button>
            <span className="text-sm text-muted">
              {availability.retriesLeft} of {MAX_RETRIES} retries left
            </span>
          </>
        ) : null}
        {availability.status === 'waiting' ? (
          <>
            <Button variant="secondary" size="sm" icon={icon} disabled>
              {retryLabel} in <RetryCountdown until={availability.until} />
            </Button>
            <span className="text-sm text-muted">Waiting as the planner asked.</span>
          </>
        ) : null}
        {availability.status === 'offline' ? (
          <Button
            variant="secondary"
            size="sm"
            icon={<WifiOff aria-hidden="true" className="size-4" />}
            disabled
          >
            Waiting for connection…
          </Button>
        ) : null}
      </div>
      {availability.status === 'exhausted' ? (
        <p className="text-sm text-ink">
          We stopped after {MAX_RETRIES} retries so we don’t overload the planner. Try again later,
          or change a setting to send a new request.
        </p>
      ) : null}
      {availability.status === 'notRetryable' && !onStartFresh ? (
        <p className="text-sm text-ink">{notRetryableHint}</p>
      ) : null}
      {!suppressLiveRegion ? (
        <p aria-live="polite" className="sr-only">
          {availability.status === 'waiting'
            ? 'Retry will be available after a short wait.'
            : availability.status === 'available'
              ? 'Retry is available.'
              : ''}
        </p>
      ) : null}
    </div>
  );
}
