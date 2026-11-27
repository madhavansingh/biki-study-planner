import { VALID_PLAN } from '@/test/fixtures/plans';
import { asPlanId } from '@/services/api/ids';

import { applyCompletion } from './applyCompletion';

const [first, second] = VALID_PLAN.sessions;
if (!first || !second) throw new Error('fixture');

describe('applyCompletion', () => {
  it('replaces the confirmed session and adopts the server plan version', () => {
    const next = applyCompletion(VALID_PLAN, {
      planId: VALID_PLAN.planId,
      session: { ...first, completed: true, version: 2 },
      planVersion: 2,
    });
    expect(next.version).toBe(2);
    expect(next.sessions[0]).toMatchObject({ completed: true, version: 2 });
    expect(next.sessions[1]).toBe(second);
    expect(VALID_PLAN.sessions[0]?.completed).toBe(false); // input not mutated
  });

  it('ignores a result for another plan', () => {
    const next = applyCompletion(VALID_PLAN, {
      planId: asPlanId('plan_9999'),
      session: { ...first, completed: true, version: 2 },
      planVersion: 2,
    });
    expect(next).toBe(VALID_PLAN);
  });

  it('never lets an older session version overwrite a newer one', () => {
    const newer = applyCompletion(VALID_PLAN, {
      planId: VALID_PLAN.planId,
      session: { ...first, completed: true, version: 3 },
      planVersion: 3,
    });
    const stale = applyCompletion(newer, {
      planId: VALID_PLAN.planId,
      session: { ...first, completed: false, version: 2 },
      planVersion: 2,
    });
    expect(stale).toBe(newer);
  });
});
