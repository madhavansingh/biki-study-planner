import type { ApiError } from '@/services/api/types';

import {
  MAX_RETRIES,
  recordFailure,
  recoveryFor,
  retryAvailability,
  type FailureRecord,
} from './retryPolicy';

const T0 = 1_000_000;
const rate = (s: number): ApiError => ({ kind: 'rateLimited', status: 429, retryAfterSeconds: s });

describe('recoveryFor', () => {
  it.each<[ApiError, string]>([
    [{ kind: 'timeout' }, 'retry'],
    [{ kind: 'unavailable', status: 503 }, 'retry'],
    [{ kind: 'unknown', message: 'x' }, 'retry'],
    [{ kind: 'offline' }, 'retryWhenOnline'],
    [rate(10), 'retryAfter'],
    [{ kind: 'conflict', status: 409, reason: 'operationPayloadMismatch' }, 'reconcile'],
    [{ kind: 'invalidResponse', issues: [] }, 'none'],
    [{ kind: 'infeasiblePlan', issues: [] }, 'none'],
    [{ kind: 'notFound', status: 404 }, 'none'],
  ])('%o → %s', (error, expected) => {
    expect(recoveryFor(error)).toBe(expected);
  });
});

describe('recordFailure', () => {
  it('starts at attempt 1 for a new operation and counts retries of the same one', () => {
    const first = recordFailure(null, 'op-a', { kind: 'timeout' }, T0);
    expect(first.attempts).toBe(1);
    const second = recordFailure(first, 'op-a', { kind: 'timeout' }, T0);
    expect(second.attempts).toBe(2);
    expect(recordFailure(second, 'op-b', { kind: 'timeout' }, T0).attempts).toBe(1);
  });

  it('sets the earliest retry time from Retry-After', () => {
    expect(recordFailure(null, 'op-a', rate(10), T0).notBefore).toBe(T0 + 10_000);
  });
});

describe('retryAvailability', () => {
  const failure = (overrides: Partial<FailureRecord> = {}): FailureRecord => ({
    operationKey: 'op-a',
    attempts: 1,
    error: { kind: 'unavailable', status: 503 },
    notBefore: null,
    ...overrides,
  });

  it('allows up to three retries, then stops', () => {
    expect(retryAvailability(failure({ attempts: 1 }), T0, true)).toEqual({
      status: 'available',
      retriesLeft: 3,
    });
    expect(retryAvailability(failure({ attempts: MAX_RETRIES }), T0, true)).toEqual({
      status: 'available',
      retriesLeft: 1,
    });
    expect(retryAvailability(failure({ attempts: MAX_RETRIES + 1 }), T0, true)).toEqual({
      status: 'exhausted',
    });
  });

  it('waits for Retry-After before allowing a retry', () => {
    const limited = failure({ error: rate(10), notBefore: T0 + 10_000 });
    expect(retryAvailability(limited, T0, true)).toEqual({ status: 'waiting', until: T0 + 10_000 });
    expect(retryAvailability(limited, T0 + 9_999, true).status).toBe('waiting');
    expect(retryAvailability(limited, T0 + 10_000, true)).toEqual({
      status: 'available',
      retriesLeft: 3,
    });
  });

  it('keeps the bound while rate limited', () => {
    const limited = failure({ error: rate(10), notBefore: T0, attempts: MAX_RETRIES + 1 });
    expect(retryAvailability(limited, T0 + 60_000, true).status).toBe('exhausted');
  });

  it('waits for the connection when offline', () => {
    const offline = failure({ error: { kind: 'offline' } });
    expect(retryAvailability(offline, T0, false)).toEqual({ status: 'offline' });
    expect(retryAvailability(offline, T0, true).status).toBe('available');
  });

  it('does not offer retry for errors that retrying cannot fix', () => {
    expect(
      retryAvailability(failure({ error: { kind: 'invalidResponse', issues: [] } }), T0, true),
    ).toEqual({ status: 'notRetryable' });
  });
});
