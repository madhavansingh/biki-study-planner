/**
 * Persistence for mock-server state (assessment p.5: local storage may preserve mock-server
 * state separately from unsynced form state). Stored JSON is untrusted: it is schema-checked and
 * every stored plan must pass the same integrity rules as an API response. Anything invalid is
 * discarded as a whole and reported; it is never partially restored.
 */
import { z } from 'zod';

import { checkPlanIntegrity } from '@/services/api/planIntegrity';
import { studyPlanSchema } from '@/services/api/schemas';

import type { MockServerState } from './types';

export const MOCK_SERVER_STORAGE_KEY = 'biki.mock.server.v1';

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const EMPTY_SERVER_STATE: MockServerState = {
  schemaVersion: 1,
  nextPlanSeq: 1,
  plans: {},
  operations: {},
  replayCount: 0,
};

const operationRecordSchema = z.object({
  method: z.enum(['GET', 'POST', 'PATCH']),
  path: z.string().min(1),
  payloadKey: z.string(),
  response: z.object({
    status: z.number().int(),
    headers: z.record(z.string(), z.string()),
    body: z.unknown(),
  }),
});

const serverStateSchema = z.object({
  schemaVersion: z.literal(1),
  nextPlanSeq: z.number().int().min(1),
  plans: z.record(z.string(), studyPlanSchema),
  operations: z.record(z.string(), operationRecordSchema),
  replayCount: z.number().int().min(0),
});

export type LoadOutcome =
  | { readonly status: 'empty'; readonly state: MockServerState }
  | { readonly status: 'restored'; readonly state: MockServerState }
  | { readonly status: 'discarded'; readonly state: MockServerState; readonly reason: string };

export function loadServerState(
  storage: KeyValueStorage,
  key = MOCK_SERVER_STORAGE_KEY,
): LoadOutcome {
  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch (error: unknown) {
    return discard(storage, key, `storage unavailable (${describe(error)})`);
  }
  if (raw === null) return { status: 'empty', state: EMPTY_SERVER_STATE };

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return discard(storage, key, 'stored data is not valid JSON');
  }
  const parsed = serverStateSchema.safeParse(json);
  if (!parsed.success)
    return discard(storage, key, 'stored data does not match the expected shape');

  const broken = Object.entries(parsed.data.plans).find(
    ([id, plan]) => id !== plan.planId || checkPlanIntegrity(plan).length > 0,
  );
  if (broken) return discard(storage, key, `stored plan "${broken[0]}" breaks the plan rules`);

  return { status: 'restored', state: parsed.data };
}

export function saveServerState(
  storage: KeyValueStorage,
  state: MockServerState,
  key = MOCK_SERVER_STORAGE_KEY,
): void {
  try {
    storage.setItem(key, JSON.stringify(state));
  } catch (error: unknown) {
    console.warn(`[mock backend] Could not persist server state: ${describe(error)}`);
  }
}

function discard(storage: KeyValueStorage, key: string, reason: string): LoadOutcome {
  console.warn(`[mock backend] Discarded persisted server state: ${reason}. Starting empty.`);
  try {
    storage.removeItem(key);
  } catch {
    // Storage itself is unavailable; the in-memory state still works for this session.
  }
  return { status: 'discarded', state: EMPTY_SERVER_STATE, reason };
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : 'unknown error';
}

/** In-memory storage for tests and for browsers that block localStorage. */
export function createMemoryStorage(
  initial: Readonly<Record<string, string>> = {},
): KeyValueStorage & {
  readonly dump: () => Readonly<Record<string, string>>;
} {
  let data: Readonly<Record<string, string>> = { ...initial };
  return {
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => {
      data = { ...data, [k]: v };
    },
    removeItem: (k) => {
      data = Object.fromEntries(Object.entries(data).filter(([key]) => key !== k));
    },
    dump: () => data,
  };
}
