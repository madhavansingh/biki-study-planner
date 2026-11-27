import { toIsoDate } from '@/lib/calendarDate';
import { asOperationId } from '@/services/api/ids';

import type { PlannerInput } from '../types/planner';
import { resolveIntent, settleIntent } from './operationIntent';

const INPUT: PlannerInput = {
  examDate: toIsoDate('2026-12-14'),
  dailyMinutes: 60,
  subjects: ['Science'],
  adjustWhenBehind: true,
};

function ids() {
  let n = 0;
  return () => asOperationId(`op_${String(++n)}`);
}

describe('operation intent', () => {
  it('reuses the operation id when the same payload is re-sent before it settles', () => {
    const next = ids();
    const first = resolveIntent(null, INPUT, next);
    const retry = resolveIntent(first, { ...INPUT, subjects: ['Science'] }, next);
    expect(retry.operationId).toBe(first.operationId);
  });

  it('uses a new id for a changed payload', () => {
    const next = ids();
    const first = resolveIntent(null, INPUT, next);
    expect(resolveIntent(first, { ...INPUT, dailyMinutes: 75 }, next).operationId).not.toBe(
      first.operationId,
    );
  });

  it('uses a new id for a new request after the previous one settled', () => {
    const next = ids();
    const first = settleIntent(resolveIntent(null, INPUT, next));
    expect(resolveIntent(first, INPUT, next).operationId).not.toBe(first.operationId);
  });
});
