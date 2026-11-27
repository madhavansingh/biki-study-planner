/**
 * Operation-ID strategy for plan generation (assessment p.5, R-API-06; DECISIONS D-34).
 *
 * One logical operation = one intent to generate a plan for one payload. Its operation ID is
 * reused for every re-send of that same payload until the operation settles successfully (so a
 * retry after a failure or lost response replays instead of creating a second plan). A different
 * payload, or a new request after a success, is a new logical operation with a new ID.
 */
import { stableStringify } from '@/lib/stableStringify';
import type { OperationId } from '@/services/api/types';

import type { PlannerInput } from '../types/planner';

export interface OperationIntent {
  readonly operationId: OperationId;
  readonly payloadKey: string;
  readonly settled: boolean;
}

export function resolveIntent(
  previous: OperationIntent | null,
  input: PlannerInput,
  createId: () => OperationId,
): OperationIntent {
  const payloadKey = stableStringify(input);
  if (previous && !previous.settled && previous.payloadKey === payloadKey) return previous;
  return { operationId: createId(), payloadKey, settled: false };
}

export function settleIntent(intent: OperationIntent): OperationIntent {
  return { ...intent, settled: true };
}
