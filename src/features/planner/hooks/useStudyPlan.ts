import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';

import { usePlannerApi } from '@/hooks/usePlannerApi';
import { toApiError, unwrap } from '@/services/api/errors';
import { createOperationId } from '@/services/api/ids';
import type { ApiError, OperationId } from '@/services/api/types';

import { readConfirmedPlanId, writeConfirmedPlanId } from '../services/confirmedPlanStorage';
import { resolveIntent, settleIntent, type OperationIntent } from '../services/operationIntent';
import type { PlanId, PlannerInput, StudyPlan } from '../types/planner';
import type { PlanActivity } from '../types/view';

export const planQueryKey = (planId: PlanId | null) => ['plan', planId ?? 'none'] as const;

type Outcome =
  | { readonly kind: 'none' }
  | { readonly kind: 'emptyResult'; readonly plan: StudyPlan }
  | { readonly kind: 'failed'; readonly error: ApiError };

interface UseStudyPlanOptions {
  readonly createId?: () => OperationId;
}

export interface StudyPlanState {
  /** Last confirmed plan with at least one session, or `null`. */
  readonly plan: StudyPlan | null;
  readonly activity: PlanActivity;
  /** Sends validated input through the adapter; resolves when the request settles. */
  readonly generate: (input: PlannerInput) => Promise<void>;
}

/**
 * Server-state for the study plan (assessment p.5, R-ARCH-02): restores the confirmed plan with
 * `getPlan`, generates new plans with `generatePlan`, and only replaces the confirmed plan with
 * a response that passed runtime validation. Failures and empty results never clear it.
 */
export function useStudyPlan({
  createId = createOperationId,
}: UseStudyPlanOptions = {}): StudyPlanState {
  const api = usePlannerApi();
  const queryClient = useQueryClient();
  const [confirmedPlanId, setConfirmedPlanId] = useState<PlanId | null>(() =>
    readConfirmedPlanId(),
  );
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'none' });
  const intent = useRef<OperationIntent | null>(null);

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

  const generate = useCallback(
    async (input: PlannerInput) => {
      const current = resolveIntent(intent.current, input, createId);
      intent.current = current;
      setOutcome({ kind: 'none' });
      try {
        const plan = await mutateAsync({ input, operationId: current.operationId });
        intent.current = settleIntent(current);
        if (plan.sessions.length === 0) {
          setOutcome({ kind: 'emptyResult', plan });
          return;
        }
        queryClient.setQueryData(planQueryKey(plan.planId), plan);
        writeConfirmedPlanId(plan.planId);
        setConfirmedPlanId(plan.planId);
      } catch (error: unknown) {
        // The confirmed plan is untouched; the intent stays open so a re-send reuses its id.
        setOutcome({ kind: 'failed', error: toApiError(error) });
      }
    },
    [createId, mutateAsync, queryClient],
  );

  return {
    plan: planQuery.data ?? null,
    activity: deriveActivity({
      isGenerating: isPending,
      outcome,
      isRestoring: confirmedPlanId !== null && planQuery.isPending,
      restoreError: planQuery.isError ? toApiError(planQuery.error) : null,
    }),
    generate,
  };
}

function deriveActivity(state: {
  readonly isGenerating: boolean;
  readonly outcome: Outcome;
  readonly isRestoring: boolean;
  readonly restoreError: ApiError | null;
}): PlanActivity {
  if (state.isGenerating)
    return { kind: 'loading', label: 'Generating your plan…', phase: 'generate' };
  if (state.outcome.kind === 'failed')
    return { kind: 'failed', error: state.outcome.error, during: 'generate' };
  if (state.outcome.kind === 'emptyResult') {
    const { input, replanning } = state.outcome.plan;
    return { kind: 'emptyResult', input, note: replanning.note };
  }
  if (state.isRestoring) {
    return { kind: 'loading', label: 'Loading your saved plan…', phase: 'restore' };
  }
  if (state.restoreError) return { kind: 'failed', error: state.restoreError, during: 'restore' };
  return { kind: 'idle' };
}
