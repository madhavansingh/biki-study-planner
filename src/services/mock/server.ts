/**
 * The mock backend's request handler: routing, idempotency, plan storage and completion updates.
 * Pure request → response over in-memory state that is persisted after every change. Delays and
 * network faults are added by `scenarioTransport.ts`, not here.
 */
import { z } from 'zod';

import type { StudyPlan, StudySession } from '@/features/planner/types/planner';
import { asPlanId, isValidId } from '@/services/api/ids';
import { plannerInputSchema } from '@/services/api/schemas';
import type { HttpRequest, HttpResponse } from '@/services/api/transport';
import { addMinutes, istDateTime } from '@/lib/istTime';
import { stableStringify } from '@/lib/stableStringify';
import type { IsoDate } from '@/types/common';

import { generateStudyPlan } from './generator';
import { EMPTY_SERVER_STATE, saveServerState, type KeyValueStorage } from './store';
import type { MockServerState, OperationRecord, ScenarioId } from './types';

export const RETRY_AFTER_SECONDS = 10;

const generateBodySchema = z.object({
  input: plannerInputSchema,
  operationId: z.string().refine(isValidId),
});
const completionBodySchema = z.object({
  completed: z.boolean(),
  expectedVersion: z.number().int().min(1),
  operationId: z.string().refine(isValidId),
});

export interface MockServerOptions {
  readonly storage: KeyValueStorage;
  readonly initialState: MockServerState;
  /** The backend's "today" (injected demo date). */
  readonly today: IsoDate;
  /** Retry-After value for 429 scenarios (tests shorten it). */
  readonly retryAfterSeconds?: number;
}

export interface MockServerSnapshot {
  readonly planCount: number;
  readonly operationCount: number;
  readonly replayCount: number;
}

export interface MockServer {
  readonly handle: (request: HttpRequest, scenario: ScenarioId) => HttpResponse;
  readonly snapshot: () => MockServerSnapshot;
  readonly subscribe: (listener: () => void) => () => void;
  readonly reset: () => void;
}

const json = (
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): HttpResponse => ({
  status,
  headers: { 'content-type': 'application/json', ...headers },
  body,
});
const errorResponse = (status: number, code: string, extra: Record<string, unknown> = {}) =>
  json(status, { error: { code, ...extra } });

export function createMockServer({
  storage,
  initialState,
  today,
  retryAfterSeconds = RETRY_AFTER_SECONDS,
}: MockServerOptions): MockServer {
  let state = initialState;
  /** Operation ids that already received their one simulated 503 (`unavailableOnce`). */
  const failedOnce = new Set<string>();
  let snapshot = toSnapshot(state);
  const listeners = new Set<() => void>();

  const commit = (next: MockServerState) => {
    state = next;
    snapshot = toSnapshot(next);
    saveServerState(storage, next);
    listeners.forEach((listener) => {
      listener();
    });
  };

  /** Replays or rejects a repeated operation id; `null` means "first time, go ahead". */
  const checkOperation = (key: string, payloadKey: string): HttpResponse | null => {
    const record = state.operations[key];
    if (!record) return null;
    if (record.payloadKey !== payloadKey) {
      return errorResponse(409, 'conflict', {
        reason: 'operationPayloadMismatch',
        message: 'This operation id was already used with a different payload.',
      });
    }
    commit({ ...state, replayCount: state.replayCount + 1 });
    return record.response;
  };

  const record = (
    key: string,
    entry: OperationRecord,
  ): Readonly<Record<string, OperationRecord>> => ({
    ...state.operations,
    [key]: entry,
  });

  function handleGenerate(request: HttpRequest, scenario: ScenarioId): HttpResponse {
    if (scenario === 'unavailable503') return errorResponse(503, 'unavailable');
    if (scenario === 'rateLimited429') {
      return json(
        429,
        { error: { code: 'rateLimited' } },
        { 'Retry-After': String(retryAfterSeconds) },
      );
    }
    const body = generateBodySchema.safeParse(request.body);
    if (!body.success) return errorResponse(400, 'badRequest');

    const { input, operationId } = body.data;
    if (scenario === 'unavailableOnce' && !failedOnce.has(operationId)) {
      failedOnce.add(operationId);
      return errorResponse(503, 'unavailable');
    }
    const key = `generate:${operationId}`;
    const payloadKey = stableStringify({ input });
    const existing = checkOperation(key, payloadKey);
    if (existing) return existing;

    const planId = asPlanId(`plan_${String(state.nextPlanSeq).padStart(4, '0')}`);
    const generatedAt = addMinutes(istDateTime(today, '09:00'), state.nextPlanSeq);
    const generated = generateStudyPlan({ input, planId, today, generatedAt });

    // Simulated faulty backends: answered with 200 but never stored or recorded.
    if (scenario === 'malformed200') return json(200, malformed(generated));
    if (scenario === 'overCapacity') return json(200, overCapacity(generated));

    const plan: StudyPlan =
      scenario === 'emptyPlan'
        ? {
            ...generated,
            studyDays: [],
            sessions: [],
            replanning: {
              ...generated.replanning,
              note: 'No study sessions could be scheduled for these settings.',
            },
          }
        : generated;
    const response = json(201, plan);
    commit({
      ...state,
      nextPlanSeq: state.nextPlanSeq + 1,
      plans: { ...state.plans, [plan.planId]: plan },
      operations: record(key, { method: 'POST', path: '/plans', payloadKey, response }),
    });
    return response;
  }

  function handleGetPlan(planId: string): HttpResponse {
    const plan = state.plans[planId];
    return plan ? json(200, plan) : errorResponse(404, 'notFound');
  }

  function handleCompletion(
    request: HttpRequest,
    sessionId: string,
    scenario: ScenarioId,
  ): HttpResponse {
    if (scenario === 'completionFails') return errorResponse(503, 'unavailable');
    const body = completionBodySchema.safeParse(request.body);
    if (!body.success) return errorResponse(400, 'badRequest');
    const { completed, expectedVersion, operationId } = body.data;

    const key = `completion:${operationId}`;
    const payloadKey = stableStringify({ sessionId, completed, expectedVersion });
    const existing = checkOperation(key, payloadKey);
    if (existing) return existing;

    const plan = Object.values(state.plans).find((p) => p.sessions.some((s) => s.id === sessionId));
    const session = plan?.sessions.find((s) => s.id === sessionId);
    if (!plan || !session) return errorResponse(404, 'notFound');
    if (session.version !== expectedVersion) {
      return errorResponse(409, 'conflict', { reason: 'versionMismatch', current: session });
    }

    const unchanged = session.completed === completed;
    const updatedSession: StudySession = unchanged
      ? session
      : { ...session, completed, version: session.version + 1 };
    const updatedPlan: StudyPlan = unchanged
      ? plan
      : {
          ...plan,
          version: plan.version + 1,
          sessions: plan.sessions.map((s) => (s.id === sessionId ? updatedSession : s)),
        };
    const response = json(200, {
      planId: plan.planId,
      session: updatedSession,
      planVersion: updatedPlan.version,
    });
    commit({
      ...state,
      plans: { ...state.plans, [plan.planId]: updatedPlan },
      operations: record(key, { method: 'PATCH', path: request.path, payloadKey, response }),
    });
    return response;
  }

  return {
    handle(request, scenario) {
      const planMatch = /^\/plans\/([^/]+)$/.exec(request.path);
      const completionMatch = /^\/sessions\/([^/]+)\/completion$/.exec(request.path);
      if (request.method === 'POST' && request.path === '/plans')
        return handleGenerate(request, scenario);
      if (request.method === 'GET' && planMatch?.[1])
        return handleGetPlan(decodeURIComponent(planMatch[1]));
      if (request.method === 'PATCH' && completionMatch?.[1]) {
        return handleCompletion(request, decodeURIComponent(completionMatch[1]), scenario);
      }
      return errorResponse(404, 'notFound');
    },
    snapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    reset() {
      commit(EMPTY_SERVER_STATE);
    },
  };
}

function toSnapshot(state: MockServerState): MockServerSnapshot {
  return {
    planCount: Object.keys(state.plans).length,
    operationCount: Object.keys(state.operations).length,
    replayCount: state.replayCount,
  };
}

/** A 200 body that breaks the schema: missing field, timezone-free timestamp, string duration. */
function malformed(plan: StudyPlan): unknown {
  const withoutTimestamp = Object.fromEntries(
    Object.entries(plan).filter(([key]) => key !== 'generatedAt'),
  );
  return {
    ...withoutTimestamp,
    sessions: plan.sessions.map((s, i) =>
      i === 0
        ? { ...s, startsAt: s.startsAt.slice(0, 19), durationMinutes: String(s.durationMinutes) }
        : s,
    ),
  };
}

/**
 * A schema-valid 200 body whose first day exceeds the learner's daily capacity: the day's last
 * session is lengthened by an hour (times and duration stay consistent, so only capacity fails).
 */
function overCapacity(plan: StudyPlan): StudyPlan {
  const firstDay = plan.studyDays[0];
  const last = plan.sessions.filter((s) => s.startsAt.startsWith(firstDay ?? '-')).at(-1);
  if (!firstDay || !last) return plan;
  const longer: StudySession = {
    ...last,
    endsAt: addMinutes(last.endsAt, 60),
    durationMinutes: last.durationMinutes + 60,
  };
  return { ...plan, sessions: plan.sessions.map((s) => (s.id === last.id ? longer : s)) };
}
