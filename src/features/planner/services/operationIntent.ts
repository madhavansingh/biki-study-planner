/**
 * Operation-ID strategy (assessment p.5, R-API-06; DECISIONS D-34), shared by plan generation
 * and session completion.
 *
 * One logical operation = one intent for one payload (e.g. generate with these settings, or set
 * this session to completed at this version). Its operation ID is
 * reused for every re-send of that same payload until the operation settles successfully (so a
 * retry after a failure or lost response replays instead of creating a second plan). A different
 * payload, or a new request after a success, is a new logical operation with a new ID.
 */
import { stableStringify } from '@/lib/stableStringify';
import type { OperationId } from '@/services/api/types';

export interface OperationIntent {
  readonly operationId: OperationId;
  readonly payloadKey: string;
  readonly settled: boolean;
}

export function resolveIntent(
  previous: OperationIntent | null,
  payload: unknown,
  createId: () => OperationId,
): OperationIntent {
  const payloadKey = stableStringify(payload);
  if (previous && !previous.settled && previous.payloadKey === payloadKey) return previous;
  return { operationId: createId(), payloadKey, settled: false };
}

export function settleIntent(intent: OperationIntent): OperationIntent {
  return { ...intent, settled: true };
}
