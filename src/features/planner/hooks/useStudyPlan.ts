import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useNow } from '@/hooks/useNow';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { usePlannerApi } from '@/hooks/usePlannerApi';
import { stableStringify } from '@/lib/stableStringify';
import { toApiError, unwrap } from '@/services/api/errors';
import { createOperationId } from '@/services/api/ids';
import type { OperationId } from '@/services/api/types';

import {
  readConfirmedPlanIdWithStatus,
  writeConfirmedPlanId,
} from '../services/confirmedPlanStorage';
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
  /** True while an active (non-superseded) generation request is in flight. */
  readonly isGenerating: boolean;
  /** Notice shown when a generation request was cancelled because settings changed (SM-13). */
  readonly staleNotice: string | null;
  /** Notice shown when a corrupted saved plan pointer had to be cleared (SM-15c). */
  readonly restoreWarning: string | null;
  /** Cancels the in-flight generation request when the learner edits settings (SM-13). */
  readonly cancelStaleGeneration: () => void;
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
 * recovery (p.4 SM-10/11/14, p.5) and late-response protection (SM-13). The confirmed plan is
 * replaced only by a validated plan with sessions; failures, retries, empty results and stale
 * responses never touch it.
 */
export function useStudyPlan({
  createId = createOperationId,
}: UseStudyPlanOptions = {}): StudyPlanState {
  const api = usePlannerApi();
  const queryClient = useQueryClient();
  const online = useOnlineStatus();
  const [initialPlanRead] = useState(() => readConfirmedPlanIdWithStatus());
  const [confirmedPlanId, setConfirmedPlanId] = useState<PlanId | null>(() =>
    initialPlanRead.status === 'ok' ? initialPlanRead.planId : null,
  );
  const [restoreWarning] = useState<string | null>(() =>
    initialPlanRead.status === 'corrupt'
      ? 'Your saved plan reference could not be read and was cleared.'
      : null,
  );
  const [emptyResult, setEmptyResult] = useState<StudyPlan | null>(null);
  const [failure, setFailure] = useState<GenerationFailure | null>(null);
  const [rateLimitUntil, setRateLimitUntil] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(1);
  const [restoreAttempts, setRestoreAttempts] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [staleNotice, setStaleNotice] = useState<string | null>(null);
  const intent = useRef<OperationIntent | null>(null);
  const inFlight = useRef(false);
  const activeKeyRef = useRef<string | null>(null);
  const requestSeq = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const now = useNow(failure?.notBefore ?? rateLimitUntil);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const planQuery = useQuery({
    queryKey: planQueryKey(confirmedPlanId),
    enabled: confirmedPlanId !== null,
    queryFn: async ({ signal }) => {
      if (confirmedPlanId === null) throw new Error('No confirmed plan to load.');
      return unwrap(await api.getPlan(confirmedPlanId, { signal }));
    },
  });

  const { mutateAsync } = useMutation({
    mutationFn: async (request: {
      readonly input: PlannerInput;
      readonly operationId: OperationId;
      readonly signal: AbortSignal;
    }) =>
      unwrap(
        await api.generatePlan(request.input, request.operationId, { signal: request.signal }),
      ),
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

  const cancelStaleGeneration = useCallback(() => {
    if (!inFlight.current) return;
    requestSeq.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    inFlight.current = false;
    activeKeyRef.current = null;
    setIsGenerating(false);
    setStaleNotice(
      'Your settings changed while generating, so the previous request was cancelled and will not overwrite your plan.',
    );
  }, []);

  const send = useCallback(
    async (input: PlannerInput, options: { readonly fresh: boolean }): Promise<SendOutcome> => {
      const key = stableStringify(input);
      // Same-input double-click while already generating: ignore without aborting.
      if (inFlight.current && !options.fresh && activeKeyRef.current === key) return 'ignored';
      if (blockReason(input, Date.now()) !== null) return 'blocked';

      // If an older request with different settings is still in flight, abort & supersede it.
      if (inFlight.current) {
        abortControllerRef.current?.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const seq = ++requestSeq.current;

      const previous = !options.fresh && failure?.operationKey === key ? failure : null;
      if (options.fresh) intent.current = null; // conflict: new logical operation, new id
      const current = resolveIntent(intent.current, input, createId);
      intent.current = current;

      inFlight.current = true;
      activeKeyRef.current = key;
      setIsGenerating(true);
      setStaleNotice(null);
      setAttempt(previous ? previous.attempts + 1 : 1);
      setEmptyResult(null);
      try {
        const plan = await mutateAsync({
          input,
          operationId: current.operationId,
          signal: controller.signal,
        });
        if (seq !== requestSeq.current) return 'ignored';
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
        const apiError = toApiError(error);
        if (seq !== requestSeq.current || apiError.kind === 'aborted') return 'ignored';
        // Confirmed plan untouched; the intent stays open so a retry reuses its operation id.
        const next = { ...recordFailure(previous, key, apiError, Date.now()), input };
        setFailure(next);
        if (next.notBefore !== null) setRateLimitUntil(next.notBefore);
        return 'failed';
      } finally {
        if (seq === requestSeq.current) {
          inFlight.current = false;
          activeKeyRef.current = null;
          abortControllerRef.current = null;
          setIsGenerating(false);
        }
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
      isGenerating,
      attempt,
      failure,
      emptyResult,
      isRestoring: confirmedPlanId !== null && (planQuery.isPending || planQuery.isRefetching),
      restoreFailure,
      now,
      online,
    }),
    isGenerating,
    staleNotice,
    restoreWarning,
    cancelStaleGeneration,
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
