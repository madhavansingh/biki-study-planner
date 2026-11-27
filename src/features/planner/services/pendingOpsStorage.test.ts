import { asOperationId, asPlanId, asSessionId } from '@/services/api/ids';
import { createMemoryStorage } from '@/services/mock/store';

import {
  clearAllPendingOps,
  PENDING_OPS_STORAGE_KEY,
  readPendingOps,
  readPendingOpsWithStatus,
  removePendingOp,
  writePendingOp,
} from './pendingOpsStorage';

const opA = {
  operationId: asOperationId('op_00000000-0000-4000-8000-000000000001'),
  planId: asPlanId('plan_0001'),
  sessionId: asSessionId('plan_0001-s01'),
  completed: true,
  expectedVersion: 1,
  payloadKey: '{"completed":true,"expectedVersion":1,"sessionId":"plan_0001-s01"}',
};

const opB = {
  operationId: asOperationId('op_00000000-0000-4000-8000-000000000002'),
  planId: asPlanId('plan_0001'),
  sessionId: asSessionId('plan_0001-s02'),
  completed: false,
  expectedVersion: 2,
  payloadKey: '{"completed":false,"expectedVersion":2,"sessionId":"plan_0001-s02"}',
};

describe('pendingOpsStorage', () => {
  it('writes, reads, and removes individual pending operations', () => {
    const storage = createMemoryStorage();
    writePendingOp(opA, storage);
    writePendingOp(opB, storage);

    const ops = readPendingOps(storage);
    expect(ops.size).toBe(2);
    expect(ops.get(opA.sessionId)).toEqual(opA);
    expect(ops.get(opB.sessionId)).toEqual(opB);

    removePendingOp(opA.sessionId, storage);
    const afterRemove = readPendingOps(storage);
    expect(afterRemove.size).toBe(1);
    expect(afterRemove.get(opB.sessionId)).toEqual(opB);
  });

  it('discards individual corrupt entries without wiping valid ones', () => {
    const storage = createMemoryStorage();
    storage.setItem(
      PENDING_OPS_STORAGE_KEY,
      JSON.stringify({
        [opA.sessionId]: opA,
        corrupt_entry: { bad: true },
      }),
    );

    const result = readPendingOpsWithStatus(storage);
    expect(result.hadCorruptEntries).toBe(true);
    expect(result.ops.size).toBe(1);
    expect(result.ops.get(opA.sessionId)).toEqual(opA);
  });

  it('recovers from completely malformed JSON and missing storage', () => {
    const storage = createMemoryStorage();
    storage.setItem(PENDING_OPS_STORAGE_KEY, 'not-json');

    const result = readPendingOpsWithStatus(storage);
    expect(result.hadCorruptEntries).toBe(true);
    expect(result.ops.size).toBe(0);
    expect(storage.getItem(PENDING_OPS_STORAGE_KEY)).toBeNull();

    expect(readPendingOpsWithStatus(null)).toEqual({
      ops: new Map(),
      hadCorruptEntries: false,
    });
  });

  it('clears all pending operations', () => {
    const storage = createMemoryStorage();
    writePendingOp(opA, storage);
    clearAllPendingOps(storage);
    expect(readPendingOps(storage).size).toBe(0);
  });
});
