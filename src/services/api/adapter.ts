/**
 * The API adapter: the only code that talks to the transport (assessment p.5, R-API-01..05).
 * It applies the client timeout, maps HTTP-style outcomes to typed `ApiError`s, parses every
 * response with Zod and rejects plans that break planning rules. Callers receive either a valid
 * domain object or a typed error, never partial or repaired data.
 */
import type {
  PlanId,
  PlannerInput,
  SessionCompletionResult,
  SessionId,
  StudyPlan,
} from '@/features/planner/types/planner';
import type { z } from 'zod';

import { checkPlanIntegrity, checkPlanMatchesRequest } from './planIntegrity';
import {
  describeSchemaIssues,
  errorBodySchema,
  sessionCompletionResultSchema,
  studyPlanSchema,
} from './schemas';
import {
  NetworkError,
  isAbortError,
  type HttpRequest,
  type HttpResponse,
  type Transport,
} from './transport';
import type { ApiError, ApiResponse, OperationId, PlannerApi, RequestOptions } from './types';

export const DEFAULT_TIMEOUT_MS = 8_000;
/** Used when a 429 has no usable Retry-After header (documented in DECISIONS D-35). */
export const FALLBACK_RETRY_AFTER_SECONDS = 30;

interface AdapterOptions {
  readonly transport: Transport;
  readonly timeoutMs?: number;
}

const fail = (error: ApiError): ApiResponse<never> => ({ ok: false, error });

export function createPlannerApi({
  transport,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}: AdapterOptions): PlannerApi {
  async function send(
    request: HttpRequest,
    options?: RequestOptions,
  ): Promise<HttpResponse | ApiError> {
    const controller = new AbortController();
    const timeout = { fired: false };
    const timer = setTimeout(() => {
      timeout.fired = true;
      controller.abort();
    }, timeoutMs);
    const abortFromCaller = () => {
      controller.abort();
    };
    if (options?.signal?.aborted) controller.abort();
    options?.signal?.addEventListener('abort', abortFromCaller, { once: true });

    try {
      return await transport.send(request, controller.signal);
    } catch (error: unknown) {
      if (timeout.fired) return { kind: 'timeout' };
      if (isAbortError(error)) return { kind: 'aborted' };
      if (error instanceof NetworkError) return { kind: 'offline' };
      return {
        kind: 'unknown',
        message: error instanceof Error ? error.message : 'Unexpected transport failure',
      };
    } finally {
      clearTimeout(timer);
      options?.signal?.removeEventListener('abort', abortFromCaller);
    }
  }

  return {
    async generatePlan(input: PlannerInput, operationId: OperationId, options?: RequestOptions) {
      const response = await send(
        { method: 'POST', path: '/plans', body: { input, operationId } },
        options,
      );
      return toPlanResult(response, input);
    },

    async getPlan(planId: PlanId, options?: RequestOptions) {
      const response = await send(
        { method: 'GET', path: `/plans/${encodeURIComponent(planId)}` },
        options,
      );
      return toPlanResult(response);
    },

    async setSessionCompletion(
      sessionId: SessionId,
      completed: boolean,
      expectedVersion: number,
      operationId: OperationId,
      options?: RequestOptions,
    ): Promise<ApiResponse<SessionCompletionResult>> {
      const response = await send(
        {
          method: 'PATCH',
          path: `/sessions/${encodeURIComponent(sessionId)}/completion`,
          body: { completed, expectedVersion, operationId },
        },
        options,
      );
      if (!isHttpResponse(response)) return fail(response);
      if (response.status !== 200) return fail(toHttpError(response));
      const parsed = parseBody(sessionCompletionResultSchema, response.body);
      if (!parsed.ok) return parsed;
      return parsed.data.session.id === sessionId && parsed.data.session.completed === completed
        ? parsed
        : fail({
            kind: 'invalidResponse',
            issues: ['The server confirmed a different session or state than requested.'],
          });
    },
  };
}

function isHttpResponse(value: HttpResponse | ApiError): value is HttpResponse {
  return 'status' in value && 'headers' in value;
}

function toPlanResult(
  response: HttpResponse | ApiError,
  requested?: PlannerInput,
): ApiResponse<StudyPlan> {
  if (!isHttpResponse(response)) return fail(response);
  if (response.status !== 200 && response.status !== 201) return fail(toHttpError(response));
  const parsed = parseBody(studyPlanSchema, response.body);
  if (!parsed.ok) return parsed;
  const issues = [
    ...checkPlanIntegrity(parsed.data),
    ...(requested ? checkPlanMatchesRequest(parsed.data, requested) : []),
  ];
  return issues.length > 0 ? fail({ kind: 'infeasiblePlan', issues }) : parsed;
}

function parseBody<T>(schema: z.ZodType<T>, body: unknown): ApiResponse<T> {
  const result = schema.safeParse(body);
  return result.success
    ? { ok: true, data: result.data }
    : fail({ kind: 'invalidResponse', issues: describeSchemaIssues(result.error) });
}

function toHttpError(response: HttpResponse): ApiError {
  switch (response.status) {
    case 404:
      return { kind: 'notFound', status: 404 };
    case 409: {
      const body = errorBodySchema.safeParse(response.body);
      const reason = body.success ? body.data.error.reason : undefined;
      return { kind: 'conflict', status: 409, reason: reason ?? 'operationPayloadMismatch' };
    }
    case 429:
      return {
        kind: 'rateLimited',
        status: 429,
        retryAfterSeconds: parseRetryAfter(response.headers),
      };
    case 503:
      return { kind: 'unavailable', status: 503 };
    default:
      return { kind: 'unknown', message: `Unexpected response status ${String(response.status)}` };
  }
}

/** Retry-After in delta-seconds form; anything else falls back to a documented default. */
export function parseRetryAfter(headers: Readonly<Record<string, string>>): number {
  const raw = Object.entries(headers).find(([name]) => name.toLowerCase() === 'retry-after')?.[1];
  if (raw === undefined || !/^\d{1,5}$/.test(raw.trim())) return FALLBACK_RETRY_AFTER_SECONDS;
  return Number(raw.trim());
}
