/**
 * Persistent pending completion operations (assessment p.5, SM-15b).
 *
 * Before the API call for a session-completion change, the pending op is written here so it
 * survives a browser reload.  On success the op is removed.  On reload, persisted ops are
 * re-queued so the learner's intent is not lost.
 *
 * Key: `biki.planner.pendingOps.v1`. Injectable storage for testability.
 * Zod-validated on read; individual corrupt entries are discarded without clearing the rest.
 */
import { z } from 'zod';

import type { OperationId } from '@/services/api/types';

import type { PlanId, SessionId } from '../types/planner';

export const PENDING_OPS_STORAGE_KEY = 'biki.planner.pendingOps.v1';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): Store | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** One pending completion operation exactly as written to storage. */
export interface PendingCompletionOp {
  readonly operationId: OperationId;
  readonly planId: PlanId;
  readonly sessionId: SessionId;
  readonly completed: boolean;
  readonly expectedVersion: number;
  readonly payloadKey: string;
  readonly createdAt?: string;
}

const pendingOpSchema = z.object({
  operationId: z.string(),
  planId: z.string(),
  sessionId: z.string(),
  completed: z.boolean(),
  expectedVersion: z.number().int().nonnegative(),
  payloadKey: z.string(),
  createdAt: z.string().optional(),
});

export interface PendingOpsReadResult {
  readonly ops: Map<SessionId, PendingCompletionOp>;
  readonly hadCorruptEntries: boolean;
}

function readAllWithStatus(storage: Store | null): {
  ops: Map<string, PendingCompletionOp>;
  hadCorruptEntries: boolean;
} {
  try {
    const raw = storage?.getItem(PENDING_OPS_STORAGE_KEY) ?? null;
    if (raw === null) return { ops: new Map(), hadCorruptEntries: false };
    const parsedJson: unknown = JSON.parse(raw);
    if (typeof parsedJson !== 'object' || parsedJson === null || Array.isArray(parsedJson)) {
      clearAllPendingOps(storage);
      return { ops: new Map(), hadCorruptEntries: true };
    }
    const ops = new Map<string, PendingCompletionOp>();
    let hadCorruptEntries = false;
    for (const [k, v] of Object.entries(parsedJson as Record<string, unknown>)) {
      const parsed = pendingOpSchema.safeParse(v);
      if (parsed.success) {
        ops.set(k, parsed.data as PendingCompletionOp);
      } else {
        hadCorruptEntries = true;
      }
    }
    if (hadCorruptEntries) writeAll(ops, storage);
    return { ops, hadCorruptEntries };
  } catch {
    clearAllPendingOps(storage);
    return { ops: new Map(), hadCorruptEntries: true };
  }
}

function writeAll(ops: Map<string, PendingCompletionOp>, storage: Store | null): void {
  try {
    const obj: Record<string, PendingCompletionOp> = {};
    for (const [k, v] of ops) obj[k] = v;
    storage?.setItem(PENDING_OPS_STORAGE_KEY, JSON.stringify(obj));
  } catch (error: unknown) {
    console.warn('[planner] Could not persist pending ops.', error);
  }
}

/**
 * Reads persisted pending ops and reports whether any corrupt entries were discarded (SM-15c).
 */
export function readPendingOpsWithStatus(
  storage: Store | null = defaultStorage(),
): PendingOpsReadResult {
  const { ops: all, hadCorruptEntries } = readAllWithStatus(storage);
  const ops = new Map<SessionId, PendingCompletionOp>();
  for (const [, op] of all) {
    ops.set(op.sessionId, op);
  }
  return { ops, hadCorruptEntries };
}

/**
 * Returns all persisted pending ops keyed by sessionId.
 * Individual corrupt entries are silently discarded.
 */
export function readPendingOps(
  storage: Store | null = defaultStorage(),
): Map<SessionId, PendingCompletionOp> {
  return readPendingOpsWithStatus(storage).ops;
}

/** Persists a pending op before the API call.  Never throws. */
export function writePendingOp(
  op: PendingCompletionOp,
  storage: Store | null = defaultStorage(),
): void {
  const { ops: all } = readAllWithStatus(storage);
  all.set(op.sessionId, op);
  writeAll(all, storage);
}

/** Removes a successfully-completed op.  Never throws. */
export function removePendingOp(
  sessionId: SessionId,
  storage: Store | null = defaultStorage(),
): void {
  const { ops: all } = readAllWithStatus(storage);
  all.delete(sessionId);
  writeAll(all, storage);
}

/** Clears every pending op (e.g. after full reset).  Never throws. */
export function clearAllPendingOps(storage: Store | null = defaultStorage()): void {
  try {
    storage?.removeItem(PENDING_OPS_STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}
