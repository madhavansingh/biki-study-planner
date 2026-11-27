import { useNow } from '@/hooks/useNow';

interface RetryCountdownProps {
  /** Epoch ms when retrying becomes allowed. */
  readonly until: number;
}

/**
 * Visible seconds-remaining counter. The ticking number is a `role="timer"` (not announced every
 * second); `RecoveryStatus` announces the start and end of the wait once each.
 */
export function RetryCountdown({ until }: RetryCountdownProps) {
  const now = useNow(until);
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return (
    <span role="timer" aria-live="off" className="tabular-nums">
      {seconds} s
    </span>
  );
}
