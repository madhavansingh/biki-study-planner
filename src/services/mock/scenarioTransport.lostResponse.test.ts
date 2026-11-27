import { asOperationId, asPlanId, asSessionId } from '@/services/api/ids';
import { toIsoDate } from '@/lib/calendarDate';
import { createMockBackend } from '@/services/mock/backend';
import { createMemoryStorage } from '@/services/mock/store';

describe('scenarioTransport lostResponse (SM-14b)', () => {
  it('commits on server, times out on first delivery, and replays on retry with same operationId', async () => {
    const backend = createMockBackend({
      storage: createMemoryStorage(),
      today: toIsoDate('2026-12-07'),
      scenariosEnabled: true,
      delayFor: () => 0,
      timeoutMs: 30,
    });
    backend.scenarios.set('lostResponse');

    const input = {
      examDate: toIsoDate('2026-12-10'),
      dailyMinutes: 120,
      subjects: ['Mathematics'] as const,
      adjustWhenBehind: true,
    };
    const opId = asOperationId('op_00000000-0000-4000-8000-000000000010');

    // First delivery: server commits, transport drops response -> client times out
    const first = await backend.api.generatePlan(input, opId);
    expect(first).toEqual({ ok: false, error: { kind: 'timeout' } });
    expect(backend.snapshot()).toMatchObject({ planCount: 1, operationCount: 1, replayCount: 0 });

    // Retry with same operationId: server replays the committed plan without creating a duplicate
    const retry = await backend.api.generatePlan(input, opId);
    expect(retry.ok).toBe(true);
    if (retry.ok) {
      expect(retry.data.planId).toBe(asPlanId('plan_0001'));
    }
    expect(backend.snapshot()).toMatchObject({ planCount: 1, operationCount: 1, replayCount: 1 });
  });

  it('commits completion on server, times out on first delivery, and replays on retry', async () => {
    const backend = createMockBackend({
      storage: createMemoryStorage(),
      today: toIsoDate('2026-12-07'),
      scenariosEnabled: true,
      delayFor: () => 0,
      timeoutMs: 30,
    });

    const genOp = asOperationId('op_00000000-0000-4000-8000-000000000011');
    const gen = await backend.api.generatePlan(
      {
        examDate: toIsoDate('2026-12-10'),
        dailyMinutes: 120,
        subjects: ['Mathematics'],
        adjustWhenBehind: false,
      },
      genOp,
    );
    if (!gen.ok) throw new Error('expected plan');
    const session = gen.data.sessions[0];
    if (!session) throw new Error('expected session');

    backend.scenarios.set('lostResponseCompletion');
    const compOp = asOperationId('op_00000000-0000-4000-8000-000000000012');

    const first = await backend.api.setSessionCompletion(
      asSessionId(session.id),
      true,
      session.version,
      compOp,
    );
    expect(first).toEqual({ ok: false, error: { kind: 'timeout' } });

    const retry = await backend.api.setSessionCompletion(
      asSessionId(session.id),
      true,
      session.version,
      compOp,
    );
    expect(retry.ok).toBe(true);
    if (retry.ok) {
      expect(retry.data.session.completed).toBe(true);
      expect(retry.data.session.version).toBe(2);
    }
    expect(backend.snapshot().replayCount).toBe(1);
  });
});
