/**
 * API adapter contract types (assessment p.5; docs/TECHNICAL_ARCHITECTURE.md §5).
 * Implemented by `createPlannerApi` (adapter.ts) over a transport (the mock backend).
 */
import type { Brand } from '@/types/common';
import type {
  PlanId,
  PlannerInput,
  SessionCompletionResult,
  SessionId,
  StudyPlan,
} from '@/features/planner/types/planner';

/** One ID per request intent; reused for duplicate clicks and retries (R-API-06, SM-14). */
export type OperationId = Brand<string, 'OperationId'>;

/** Structured reasons a 200 response was rejected after runtime validation (R-PLAN-01..06). */
export type PlanIssueCode =
  | 'duplicateSessionId'
  | 'overlappingSessions'
  | 'overCapacity'
  | 'invalidTimestamp'
  | 'invalidDuration'
  | 'tooManyStudyDays'
  | 'tooManySessions'
  | 'outOfWindow'
  | 'durationMismatch'
  | 'unselectedSubject'
  | 'inputMismatch'
  | 'scheduleMismatch';

export interface PlanIssue {
  readonly code: PlanIssueCode;
  readonly message: string;
  readonly sessionId?: SessionId;
}

/** Normalised failure surfaced to hooks and UI. Never thrown as an untyped value. */
export type ApiError =
  | { readonly kind: 'timeout' }
  | { readonly kind: 'offline' }
  | { readonly kind: 'aborted' }
  | { readonly kind: 'notFound'; readonly status: 404 }
  | { readonly kind: 'unavailable'; readonly status: 503 }
  | { readonly kind: 'rateLimited'; readonly status: 429; readonly retryAfterSeconds: number }
  | {
      readonly kind: 'conflict';
      readonly status: 409;
      readonly reason: 'operationPayloadMismatch' | 'versionMismatch';
    }
  | { readonly kind: 'invalidResponse'; readonly issues: readonly string[] }
  | { readonly kind: 'infeasiblePlan'; readonly issues: readonly PlanIssue[] }
  | { readonly kind: 'unknown'; readonly message: string };

export type ApiErrorKind = ApiError['kind'];

/** Discriminated result envelope returned by the adapter. */
export type ApiResponse<T> =
  { readonly ok: true; readonly data: T } | { readonly ok: false; readonly error: ApiError };

export interface RequestOptions {
  readonly signal?: AbortSignal;
}

/** The three operations required by the assessment (R-API-01..03). */
export interface PlannerApi {
  generatePlan(
    input: PlannerInput,
    operationId: OperationId,
    options?: RequestOptions,
  ): Promise<ApiResponse<StudyPlan>>;
  getPlan(planId: PlanId, options?: RequestOptions): Promise<ApiResponse<StudyPlan>>;
  setSessionCompletion(
    sessionId: SessionId,
    completed: boolean,
    expectedVersion: number,
    operationId: OperationId,
    options?: RequestOptions,
  ): Promise<ApiResponse<SessionCompletionResult>>;
}

/** Lifecycle of a single request as seen by the UI. */
export type RequestStatus = 'idle' | 'pending' | 'success' | 'error';
