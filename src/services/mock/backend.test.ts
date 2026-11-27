import type { PlannerInput } from '@/features/planner/types/planner';
import { asOperationId } from '@/services/api/ids';
import { DEFAULT_TIMEOUT_MS } from '@/services/api/adapter';
import { toIsoDate } from '@/lib/calendarDate';

import { createMockBackend } from './backend';
import { MOCK_SERVER_STORAGE_KEY, createMemoryStorage, type KeyValueStorage } from './store';
import type { ScenarioId } from './types';

const TODAY = toIsoDate('2026-12-07');
const INPUT: PlannerInput = {
  examDate: toIsoDate('2026-12-12'),
  dailyMinutes: 90,
  subjects: ['Mathematics', 'History'],
  adjustWhenBehind: true,
};
const op = (id: string) => asOperationId(id);

function setup(scenario: ScenarioId = 'normal', storage: KeyValueStorage = createMemoryStorage()) {
  const backend = createMockBackend({
    storage,
    today: TODAY,
    scenariosEnabled: true,
    delayFor: (s) => (s === 'timeout' ? null : 0),
  });
  backend.scenarios.set(scenario);
  return { backend, api: backend.api, storage };
}

async function generateOk(api: ReturnType<typeof setup>['api'], id = 'op_1', input = INPUT) {
  const result = await api.generatePlan(input, op(id));
  if (!result.ok) throw new Error(`expected success, got ${result.error.kind}`);
  return result.data;
}

describe('mock backend: generation and retrieval', () => {
  it('generates a validated plan for the submitted input and retrieves it by id', async () => {
    const { api } = setup();
    const plan = await generateOk(api);
    expect(plan.input).toEqual(INPUT);
    expect(plan.planId).toBe('plan_0001');
    expect(plan.generatedAt).toBe('2026-12-07T09:01:00+05:30');

    const fetched = await api.getPlan(plan.planId);
    expect(fetched).toEqual({ ok: true, data: plan });
  });

  it('returns notFound for an unknown plan', async () => {
    const { api } = setup();
    const { asPlanId } = await import('@/services/api/ids');
    expect(await api.getPlan(asPlanId('plan_9999'))).toEqual({
      ok: false,
      error: { kind: 'notFound', status: 404 },
    });
  });
});

describe('mock backend: idempotency (R-API-06)', () => {
  it('replays the same result for the same operation id and payload, storing one plan', async () => {
    const { api, backend } = setup();
    const first = await generateOk(api, 'op_same');
    const second = await generateOk(api, 'op_same');
    expect(second).toEqual(first);
    expect(backend.snapshot()).toMatchObject({ planCount: 1, operationCount: 1, replayCount: 1 });
  });

  it('returns a conflict for the same operation id with a changed payload', async () => {
    const { api, backend } = setup();
    await generateOk(api, 'op_same');
    const result = await api.generatePlan({ ...INPUT, dailyMinutes: 120 }, op('op_same'));
    expect(result).toEqual({
      ok: false,
      error: { kind: 'conflict', status: 409, reason: 'operationPayloadMismatch' },
    });
    expect(backend.snapshot().planCount).toBe(1);
  });

  it('creates a new plan for a new operation id', async () => {
    const { api, backend } = setup();
    const a = await generateOk(api, 'op_a');
    const b = await generateOk(api, 'op_b');
    expect(b.planId).not.toBe(a.planId);
    expect(backend.snapshot().planCount).toBe(2);
  });
});

describe('mock backend: setSessionCompletion', () => {
  it('accepts a valid request, bumps versions and persists the change', async () => {
    const { api } = setup();
    const plan = await generateOk(api);
    const [first] = plan.sessions;
    if (!first) throw new Error('plan has sessions');

    const result = await api.setSessionCompletion(first.id, true, 1, op('op_c1'));
    expect(result.ok && result.data.session).toMatchObject({
      id: first.id,
      completed: true,
      version: 2,
    });
    expect(result.ok && result.data.planVersion).toBe(2);

    const refreshed = await api.getPlan(plan.planId);
    expect(refreshed.ok && refreshed.data.sessions[0]?.completed).toBe(true);
  });

  it('rejects a stale expectedVersion', async () => {
    const { api } = setup();
    const plan = await generateOk(api);
    const [first] = plan.sessions;
    if (!first) throw new Error('plan has sessions');
    await api.setSessionCompletion(first.id, true, 1, op('op_c1'));

    expect(await api.setSessionCompletion(first.id, false, 1, op('op_c2'))).toEqual({
      ok: false,
      error: { kind: 'conflict', status: 409, reason: 'versionMismatch' },
    });
  });

  it('replays a repeated completion operation without changing it twice', async () => {
    const { api } = setup();
    const plan = await generateOk(api);
    const [first] = plan.sessions;
    if (!first) throw new Error('plan has sessions');
    const a = await api.setSessionCompletion(first.id, true, 1, op('op_c1'));
    const b = await api.setSessionCompletion(first.id, true, 1, op('op_c1'));
    expect(b).toEqual(a);
    const refreshed = await api.getPlan(plan.planId);
    expect(refreshed.ok && refreshed.data.version).toBe(2);
  });
});

describe('mock backend: scenarios', () => {
  it('slow: still returns a valid plan', async () => {
    const { api } = setup('slow');
    expect((await api.generatePlan(INPUT, op('op_1'))).ok).toBe(true);
  });

  it('emptyPlan: returns a valid plan with zero sessions (not an error)', async () => {
    const { api } = setup('emptyPlan');
    const plan = await generateOk(api);
    expect(plan.sessions).toEqual([]);
    expect(plan.studyDays).toEqual([]);
  });

  it('timeout: the client gives up after the timeout and nothing is stored', async () => {
    vi.useFakeTimers();
    const { api, backend } = setup('timeout');
    const pending = api.generatePlan(INPUT, op('op_1'));
    await vi.advanceTimersByTimeAsync(DEFAULT_TIMEOUT_MS);
    expect(await pending).toEqual({ ok: false, error: { kind: 'timeout' } });
    expect(backend.snapshot().planCount).toBe(0);
    vi.useRealTimers();
  });

  it.each([
    ['offline', { kind: 'offline' }],
    ['unavailable503', { kind: 'unavailable', status: 503 }],
    ['rateLimited429', { kind: 'rateLimited', status: 429, retryAfterSeconds: 10 }],
  ] as const)('%s: returns a typed error and stores nothing', async (scenario, error) => {
    const { api, backend } = setup(scenario);
    expect(await api.generatePlan(INPUT, op('op_1'))).toEqual({ ok: false, error });
    expect(backend.snapshot()).toMatchObject({ planCount: 0, operationCount: 0 });
  });

  it('malformed200: the adapter rejects the body as an invalid response', async () => {
    const { api, backend } = setup('malformed200');
    const result = await api.generatePlan(INPUT, op('op_1'));
    expect(!result.ok && result.error.kind).toBe('invalidResponse');
    expect(backend.snapshot().planCount).toBe(0);
  });

  it('overCapacity: the adapter rejects the plan as infeasible', async () => {
    const { api } = setup('overCapacity');
    const result = await api.generatePlan(INPUT, op('op_1'));
    expect(result.ok).toBe(false);
    if (result.ok || result.error.kind !== 'infeasiblePlan') throw new Error('expected infeasible');
    expect(result.error.issues.map((i) => i.code)).toContain('overCapacity');
  });

  it('duplicateReplay: double delivery yields one plan and one replay', async () => {
    const { api, backend } = setup('duplicateReplay');
    await generateOk(api);
    expect(backend.snapshot()).toMatchObject({ planCount: 1, replayCount: 1 });
  });

  it('operationConflict: a reused id with a changed payload yields HTTP 409', async () => {
    const { api } = setup('operationConflict');
    await generateOk(api, 'op_first');
    const result = await api.generatePlan({ ...INPUT, dailyMinutes: 60 }, op('op_second'));
    expect(!result.ok && result.error.kind).toBe('conflict');
  });

  it('applies generation scenarios only to generation: getPlan still works under 503', async () => {
    const storage = createMemoryStorage();
    const { api } = setup('normal', storage);
    const plan = await generateOk(api);
    const { api: degraded } = setup('unavailable503', storage);
    expect((await degraded.getPlan(plan.planId)).ok).toBe(true);
  });

  it('production mode ignores a stored fault scenario', async () => {
    const storage = createMemoryStorage({ 'biki.mock.scenario.v1': 'unavailable503' });
    const backend = createMockBackend({
      storage,
      today: TODAY,
      scenariosEnabled: false,
      delayFor: () => 0,
    });
    expect(backend.scenarios.get()).toBe('normal');
    expect((await backend.api.generatePlan(INPUT, op('op_1'))).ok).toBe(true);
  });
});

describe('mock backend: persistence', () => {
  it('restores saved plans and operation records after a reload', async () => {
    const storage = createMemoryStorage();
    const { api } = setup('normal', storage);
    const plan = await generateOk(api, 'op_keep');

    const reloaded = setup('normal', storage);
    expect(reloaded.backend.loadOutcome.status).toBe('restored');
    expect(await reloaded.api.getPlan(plan.planId)).toEqual({ ok: true, data: plan });
    // The operation record survived too: the same id + payload replays, no new plan.
    expect(await generateOk(reloaded.api, 'op_keep')).toEqual(plan);
    expect(reloaded.backend.snapshot()).toMatchObject({ planCount: 1, replayCount: 1 });
    // And the plan sequence continues instead of reusing ids.
    expect((await generateOk(reloaded.api, 'op_new')).planId).toBe('plan_0002');
  });

  it.each([
    ['not JSON', '{oops'],
    ['wrong shape', JSON.stringify({ schemaVersion: 2 })],
  ])('discards corrupted state (%s) and starts empty', (_label, raw) => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const storage = createMemoryStorage({ [MOCK_SERVER_STORAGE_KEY]: raw });
    const { backend } = setup('normal', storage);
    expect(backend.loadOutcome.status).toBe('discarded');
    expect(backend.snapshot().planCount).toBe(0);
    expect(storage.getItem(MOCK_SERVER_STORAGE_KEY)).toBeNull();
  });

  it('rejects a stored plan that breaks the plan rules instead of restoring it', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const storage = createMemoryStorage();
    const { api } = setup('normal', storage);
    const plan = await generateOk(api);
    const saved = JSON.parse(storage.getItem(MOCK_SERVER_STORAGE_KEY) ?? '{}') as {
      plans: Record<string, { input: { dailyMinutes: number } }>;
    };
    const stored = saved.plans[plan.planId];
    if (!stored) throw new Error('plan stored');
    stored.input.dailyMinutes = 30; // now every day is over capacity
    storage.setItem(MOCK_SERVER_STORAGE_KEY, JSON.stringify(saved));

    const reloaded = setup('normal', storage);
    expect(reloaded.backend.loadOutcome).toMatchObject({ status: 'discarded' });
    expect((await reloaded.api.getPlan(plan.planId)).ok).toBe(false);
  });
});
