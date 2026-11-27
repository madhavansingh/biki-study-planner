import { VALID_PLAN, wire } from '@/test/fixtures/plans';

import { DEFAULT_TIMEOUT_MS, createPlannerApi, parseRetryAfter } from './adapter';
import { asOperationId } from './ids';
import { NetworkError, type HttpRequest, type HttpResponse, type Transport } from './transport';

const OP = asOperationId('op_test');

function transportReturning(response: HttpResponse | (() => Promise<HttpResponse>)) {
  const requests: HttpRequest[] = [];
  const transport: Transport = {
    send: (request) => {
      requests.push(request);
      return typeof response === 'function' ? response() : Promise.resolve(response);
    },
  };
  return { transport, requests };
}

const ok = (body: unknown): HttpResponse => ({ status: 200, headers: {}, body: wire(body) });

describe('createPlannerApi.generatePlan', () => {
  it('sends the validated input with the operation id and returns a typed plan', async () => {
    const { transport, requests } = transportReturning(ok(VALID_PLAN));
    const result = await createPlannerApi({ transport }).generatePlan(VALID_PLAN.input, OP);

    expect(requests).toEqual([
      { method: 'POST', path: '/plans', body: { input: VALID_PLAN.input, operationId: OP } },
    ]);
    expect(result).toEqual({ ok: true, data: VALID_PLAN });
  });

  it('rejects a malformed 200 response instead of trusting it', async () => {
    const { transport } = transportReturning(
      ok({ ...VALID_PLAN, sessions: [{ id: 'x', startsAt: 'tomorrow' }] }),
    );
    const result = await createPlannerApi({ transport }).generatePlan(VALID_PLAN.input, OP);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.kind).toBe('invalidResponse');
  });

  it('rejects a timestamp without an offset', async () => {
    const [first] = VALID_PLAN.sessions;
    const { transport } = transportReturning(
      ok({ ...VALID_PLAN, sessions: [{ ...first, startsAt: '2026-12-08T17:00:00' }] }),
    );
    const result = await createPlannerApi({ transport }).generatePlan(VALID_PLAN.input, OP);
    expect(!result.ok && result.error.kind).toBe('invalidResponse');
  });

  it('rejects a schema-valid but over-capacity plan as infeasible', async () => {
    const tight = { ...VALID_PLAN, input: { ...VALID_PLAN.input, dailyMinutes: 60 } };
    const { transport } = transportReturning(ok(tight));
    const result = await createPlannerApi({ transport }).generatePlan(tight.input, OP);
    expect(!result.ok && result.error.kind).toBe('infeasiblePlan');
  });

  it('rejects a plan built for different settings than requested', async () => {
    const { transport } = transportReturning(ok(VALID_PLAN));
    const result = await createPlannerApi({ transport }).generatePlan(
      { ...VALID_PLAN.input, dailyMinutes: 120 },
      OP,
    );
    expect(
      !result.ok && result.error.kind === 'infeasiblePlan' && result.error.issues[0]?.code,
    ).toBe('inputMismatch');
  });

  it.each([
    [503, { kind: 'unavailable', status: 503 }],
    [404, { kind: 'notFound', status: 404 }],
    [500, { kind: 'unknown', message: 'Unexpected response status 500' }],
  ])('maps HTTP %i to a typed error', async (status, expected) => {
    const { transport } = transportReturning({ status, headers: {}, body: {} });
    const result = await createPlannerApi({ transport }).generatePlan(VALID_PLAN.input, OP);
    expect(result).toEqual({ ok: false, error: expected });
  });

  it('reads Retry-After from a 429', async () => {
    const { transport } = transportReturning({
      status: 429,
      headers: { 'Retry-After': '10' },
      body: {},
    });
    const result = await createPlannerApi({ transport }).generatePlan(VALID_PLAN.input, OP);
    expect(result).toEqual({
      ok: false,
      error: { kind: 'rateLimited', status: 429, retryAfterSeconds: 10 },
    });
  });

  it('maps a 409 with its reason', async () => {
    const { transport } = transportReturning({
      status: 409,
      headers: {},
      body: { error: { code: 'conflict', reason: 'operationPayloadMismatch' } },
    });
    const result = await createPlannerApi({ transport }).generatePlan(VALID_PLAN.input, OP);
    expect(!result.ok && result.error).toEqual({
      kind: 'conflict',
      status: 409,
      reason: 'operationPayloadMismatch',
    });
  });

  it('maps a network failure to offline', async () => {
    const transport: Transport = { send: () => Promise.reject(new NetworkError('down')) };
    const result = await createPlannerApi({ transport }).generatePlan(VALID_PLAN.input, OP);
    expect(result).toEqual({ ok: false, error: { kind: 'offline' } });
  });

  it('times out a request that never answers and aborts the transport', async () => {
    vi.useFakeTimers();
    let sawAbort = false;
    const transport: Transport = {
      send: (_request, signal) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => {
            sawAbort = true;
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    };
    const pending = createPlannerApi({ transport }).generatePlan(VALID_PLAN.input, OP);
    await vi.advanceTimersByTimeAsync(DEFAULT_TIMEOUT_MS);
    expect(await pending).toEqual({ ok: false, error: { kind: 'timeout' } });
    expect(sawAbort).toBe(true);
    vi.useRealTimers();
  });

  it('reports a caller abort as aborted, not as a timeout', async () => {
    const controller = new AbortController();
    const transport: Transport = {
      send: (_request, signal) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    };
    const pending = createPlannerApi({ transport }).generatePlan(VALID_PLAN.input, OP, {
      signal: controller.signal,
    });
    controller.abort();
    expect(await pending).toEqual({ ok: false, error: { kind: 'aborted' } });
  });
});

describe('createPlannerApi.getPlan', () => {
  it('requests the plan by id and validates it', async () => {
    const { transport, requests } = transportReturning(ok(VALID_PLAN));
    const result = await createPlannerApi({ transport }).getPlan(VALID_PLAN.planId);
    expect(requests[0]).toEqual({ method: 'GET', path: '/plans/plan_0001' });
    expect(result.ok).toBe(true);
  });
});

describe('createPlannerApi.setSessionCompletion', () => {
  const [first] = VALID_PLAN.sessions;
  if (!first) throw new Error('fixture');

  it('sends completed, expectedVersion and operationId and returns the confirmed session', async () => {
    const confirmed = { ...first, completed: true, version: 2 };
    const { transport, requests } = transportReturning(
      ok({ planId: VALID_PLAN.planId, session: confirmed, planVersion: 2 }),
    );
    const result = await createPlannerApi({ transport }).setSessionCompletion(
      first.id,
      true,
      1,
      OP,
    );
    expect(requests[0]).toEqual({
      method: 'PATCH',
      path: '/sessions/plan_0001-s01/completion',
      body: { completed: true, expectedVersion: 1, operationId: OP },
    });
    expect(result).toEqual({
      ok: true,
      data: { planId: VALID_PLAN.planId, session: confirmed, planVersion: 2 },
    });
  });

  it('rejects a confirmation that does not match the request', async () => {
    const { transport } = transportReturning(
      ok({ planId: VALID_PLAN.planId, session: { ...first, completed: false }, planVersion: 2 }),
    );
    const result = await createPlannerApi({ transport }).setSessionCompletion(
      first.id,
      true,
      1,
      OP,
    );
    expect(!result.ok && result.error.kind).toBe('invalidResponse');
  });
});

describe('parseRetryAfter', () => {
  it('accepts delta-seconds and falls back otherwise', () => {
    expect(parseRetryAfter({ 'retry-after': '7' })).toBe(7);
    expect(parseRetryAfter({ 'Retry-After': 'Wed, 21 Oct 2026 07:28:00 GMT' })).toBe(30);
    expect(parseRetryAfter({})).toBe(30);
  });
});
