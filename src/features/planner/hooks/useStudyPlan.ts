import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useRef, useState } from 'react';

import { useNow } from '@/hooks/useNow';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { usePlannerApi } from '@/hooks/usePlannerApi';
import { stableStringify } from '@/lib/stableStringify';
import { toApiError, unwrap } from '@/services/api/errors';
import { createOperationId } from '@/services/api/ids';
import type { OperationId } from '@/services/api/types';

import { readConfirmedPlanId, writeConfirmedPlanId } from '../services/confirmedPlanStorage';
import { resolveIntent, settleIntent, type OperationIntent } from '../services/operationIntent';
import {
  MAX_RETRIES,
  recordFailure,
  retryAvailability,
  type FailureRecord,
} from '../services/retryPolicy';
import type { PlanId, PlannerInput, StudyPlan } from '../types/planner';
import type { PlanActivity } from '../types/view';

export const planQueryKey = (planId: PlanId | null) => ['plan', planId ?? 'none'] as const;

export type SendOutcome = 'confirmed' | 'empty' | 'failed' | 'blocked' | 'ignored';

interface GenerationFailure extends FailureRecord {
  /** The original validated request, re-sent unchanged by Retry. */
  readonly input: PlannerInput;
}

interface UseStudyPlanOptions {
  readonly createId?: () => OperationId;
}

export interface StudyPlanState {
  /** Last confirmed plan with at least one session, or `null`. */
  readonly plan: StudyPlan | null;
  readonly activity: PlanActivity;
  /** Sends validated input through the adapter (Generate plan). */
  readonly generate: (input: PlannerInput) => Promise<SendOutcome>;
  /** Re-sends the failed request unchanged, with the same operation id, within the bound. */
  readonly retry: () => Promise<SendOutcome>;
  /** After a conflict: send the failed request again as a new operation (new operation id). */
  readonly startFresh: () => Promise<SendOutcome>;
  /** Why Generate must wait for these settings (429 wait or retry bound reached), or null. */
  readonly blockReasonFor: (input: PlannerInput | null) => string | null;
}

/**
 * Server state for the study plan (assessment p.5, R-ARCH-02) with bounded, learner-initiated
 * recovery (p.4 SM-10/11/14, p.5). The confirmed plan is replaced only by a validated plan with
 * sessions; failures, retries and empty results never touch it.
 */
export function useStudyPlan({
  createId = createOperationId,
}: UseStudyPlanOptions = {}): StudyPlanState {
  const api = usePlannerApi();
  const queryClient = useQueryClient();
  const online = useOnlineStatus();
  const [confirmedPlanId, setConfirmedPlanId] = useState<PlanId | null>(() =>
    readConfirmedPlanId(),
  );
  const [emptyResult, setEmptyResult] = useState<StudyPlan | null>(null);
  const [failure, setFailure] = useState<GenerationFailure | null>(null);
  const [rateLimitUntil, setRateLimitUntil] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(1);
  const [restoreAttempts, setRestoreAttempts] = useState(1);
  const intent = useRef<OperationIntent | null>(null);
  const inFlight = useRef(false);
  const now = useNow(failure?.notBefore ?? rateLimitUntil);

  const planQuery = useQuery({
    queryKey: planQueryKey(confirmedPlanId),
    enabled: confirmedPlanId !== null,
    queryFn: async ({ signal }) => {
      if (confirmedPlanId === null) throw new Error('No confirmed plan to load.');
      return unwrap(await api.getPlan(confirmedPlanId, { signal }));
    },
  });

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (request: {
      readonly input: PlannerInput;
      readonly operationId: OperationId;
    }) => unwrap(await api.generatePlan(request.input, request.operationId)),
  });

  const blockReason = useCallback(
    (input: PlannerInput | null, at: number): string | null => {
      if (rateLimitUntil !== null && at < rateLimitUntil) {
        const seconds = Math.ceil((rateLimitUntil - at) / 1000);
        return `The planner asked us to wait. You can generate again in ${String(seconds)} s.`;
      }
      if (
        input &&
        failure?.operationKey === stableStringify(input) &&
        failure.attempts > MAX_RETRIES
      ) {
        return `These settings failed ${String(failure.attempts)} times, so we stopped retrying. Change a setting, or try again later.`;
      }
      return null;
    },
    [failure, rateLimitUntil],
  );

  const send = useCallback(
    async (input: PlannerInput, options: { readonly fresh: boolean }): Promise<SendOutcome> => {
      if (inFlight.current) return 'ignored';
      if (blockReason(input, Date.now()) !== null) return 'blocked';

      const key = stableStringify(input);
      const previous = !options.fresh && failure?.operationKey === key ? failure : null;
      if (options.fresh) intent.current = null; // conflict: new logical operation, new id
      const current = resolveIntent(intent.current, input, createId);
      intent.current = current;

      inFlight.current = true;
      setAttempt(previous ? previous.attempts + 1 : 1);
      setEmptyResult(null);
      try {
        const plan = await mutateAsync({ input, operationId: current.operationId });
        intent.current = settleIntent(current);
        setFailure(null);
        if (plan.sessions.length === 0) {
          setEmptyResult(plan);
          return 'empty';
        }
        queryClient.setQueryData(planQueryKey(plan.planId), plan);
        writeConfirmedPlanId(plan.planId);
        setConfirmedPlanId(plan.planId);
        return 'confirmed';
      } catch (error: unknown) {
        // Confirmed plan untouched; the intent stays open so a retry reuses its operation id.
        const apiError = toApiError(error);
        const next = { ...recordFailure(previous, key, apiError, Date.now()), input };
        setFailure(next);
        if (next.notBefore !== null) setRateLimitUntil(next.notBefore);
        return 'failed';
      } finally {
        inFlight.current = false;
      }
    },
    [blockReason, createId, failure, mutateAsync, queryClient],
  );

  const generate = useCallback((input: PlannerInput) => send(input, { fresh: false }), [send]);

  const retry = useCallback(async (): Promise<SendOutcome> => {
    if (!failure || retryAvailability(failure, Date.now(), online).status !== 'available') {
      return 'blocked';
    }
    return send(failure.input, { fresh: false });
  }, [failure, online, send]);

  const startFresh = useCallback(async (): Promise<SendOutcome> => {
    if (failure?.error.kind !== 'conflict') return 'blocked';
    return send(failure.input, { fresh: true });
  }, [failure, send]);

  const restoreError = planQuery.isError ? toApiError(planQuery.error) : null;
  const restoreFailure = useMemo<FailureRecord | null>(
    () =>
      restoreError
        ? {
            operationKey: `restore:${String(confirmedPlanId)}`,
            attempts: restoreAttempts,
            error: restoreError,
            notBefore: null,
          }
        : null,
    [restoreError, confirmedPlanId, restoreAttempts],
  );

  const retryRestore = useCallback(async (): Promise<SendOutcome> => {
    if (
      !restoreFailure ||
      retryAvailability(restoreFailure, Date.now(), online).status !== 'available'
    ) {
      return 'blocked';
    }
    setRestoreAttempts((n) => n + 1);
    const result = await planQuery.refetch();
    return result.isSuccess ? 'confirmed' : 'failed';
  }, [online, planQuery, restoreFailure]);

  return {
    plan: planQuery.data ?? null,
    activity: deriveActivity({
      isGenerating: isPending,
      attempt,
      failure,
      emptyResult,
      isRestoring: confirmedPlanId !== null && (planQuery.isPending || planQuery.isRefetching),
      restoreFailure,
      now,
      online,
    }),
    generate,
    retry: failure ? retry : retryRestore,
    startFresh,
    blockReasonFor: (input) => blockReason(input, now),
  };
}

function deriveActivity(state: {
  readonly isGenerating: boolean;
  readonly attempt: number;
  readonly failure: GenerationFailure | null;
  readonly emptyResult: StudyPlan | null;
  readonly isRestoring: boolean;
  readonly restoreFailure: FailureRecord | null;
  readonly now: number;
  readonly online: boolean;
}): PlanActivity {
  if (state.isGenerating) {
    return {
      kind: 'loading',
      label:
        state.attempt > 1
          ? `Retrying (retry ${String(state.attempt - 1)} of ${String(MAX_RETRIES)})…`
          : 'Generating your plan…',
      phase: 'generate',
      attempt: state.attempt,
    };
  }
  if (state.failure) {
    return {
      kind: 'failed',
      error: state.failure.error,
      during: 'generate',
      attempts: state.failure.attempts,
      availability: retryAvailability(state.failure, state.now, state.online),
    };
  }
  if (state.emptyResult) {
    const { input, replanning } = state.emptyResult;
    return { kind: 'emptyResult', input, note: replanning.note };
  }
  if (state.isRestoring) {
    return { kind: 'loading', label: 'Loading your saved plan…', phase: 'restore', attempt: 1 };
  }
  if (state.restoreFailure) {
    return {
      kind: 'failed',
      error: state.restoreFailure.error,
      during: 'restore',
      attempts: state.restoreFailure.attempts,
      availability: retryAvailability(state.restoreFailure, state.now, state.online),
    };
  }
  return { kind: 'idle' };
}
