/**
 * Retry policy for plan generation, plan restore and completion saves (assessment p.4 SM-10/11,
 * p.5 "Stop retries after a documented bound"; DECISIONS D-42).
 *
 * - Retries are always learner-initiated (no background retry loops).
 * - At most MAX_RETRIES retries per logical operation (one operation = one payload/operation id).
 * - 429 sets an earliest-retry time from Retry-After; nothing is sent before it.
 * - Offline errors become retryable once the browser reports a connection.
 * - Malformed/infeasible responses, missing resources and cancellations are not retryable.
 */
import type { ApiError } from '@/services/api/types';

export const MAX_RETRIES = 3;

export type RecoveryAction = 'retry' | 'retryWhenOnline' | 'retryAfter' | 'reconcile' | 'none';

export function recoveryFor(error: ApiError): RecoveryAction {
  switch (error.kind) {
    case 'timeout':
    case 'unavailable':
    case 'unknown':
      return 'retry';
    case 'offline':
      return 'retryWhenOnline';
    case 'rateLimited':
      return 'retryAfter';
    case 'conflict':
      return 'reconcile';
    case 'invalidResponse':
    case 'infeasiblePlan':
    case 'notFound':
    case 'aborted':
      return 'none';
  }
}

/** The latest failure of one logical operation. `attempts` counts every send, including the first. */
export interface FailureRecord {
  readonly operationKey: string;
  readonly attempts: number;
  readonly error: ApiError;
  /** Epoch ms before which no request may be sent (from Retry-After), or null. */
  readonly notBefore: number | null;
}

export function recordFailure(
  previous: FailureRecord | null,
  operationKey: string,
  error: ApiError,
  now: number,
): FailureRecord {
  const attempts = previous?.operationKey === operationKey ? previous.attempts + 1 : 1;
  return {
    operationKey,
    attempts,
    error,
    notBefore: error.kind === 'rateLimited' ? now + error.retryAfterSeconds * 1000 : null,
  };
}

export type RetryAvailability =
  | { readonly status: 'available'; readonly retriesLeft: number }
  | { readonly status: 'waiting'; readonly until: number }
  | { readonly status: 'offline' }
  | { readonly status: 'exhausted' }
  | { readonly status: 'notRetryable' };

export function retryAvailability(
  failure: FailureRecord,
  now: number,
  online: boolean,
): RetryAvailability {
  const action = recoveryFor(failure.error);
  if (action === 'none' || action === 'reconcile') return { status: 'notRetryable' };
  const retriesUsed = failure.attempts - 1;
  if (retriesUsed >= MAX_RETRIES) return { status: 'exhausted' };
  if (failure.notBefore !== null && now < failure.notBefore) {
    return { status: 'waiting', until: failure.notBefore };
  }
  if (action === 'retryWhenOnline' && !online) return { status: 'offline' };
  return { status: 'available', retriesLeft: MAX_RETRIES - retriesUsed };
}
