import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';

import { usePlannerApi } from '@/hooks/usePlannerApi';
import { toApiError, unwrap } from '@/services/api/errors';
import { createOperationId } from '@/services/api/ids';
import type { OperationId } from '@/services/api/types';

import { resolveIntent, settleIntent, type OperationIntent } from '../services/operationIntent';
import type { PlanId, SessionId, StudyPlan } from '../types/planner';
import type { CompletionRequestState } from '../types/view';
import { applyCompletion } from '../utils/applyCompletion';
import { describeCompletionError } from '../utils/completionErrorCopy';
import { planQueryKey } from './useStudyPlan';

export type CompletionOutcome = 'confirmed' | 'failed' | 'ignored';

interface Options {
  readonly createId?: () => OperationId;
}

export interface SessionCompletion {
  /** Per-session request state; confirmed completion always comes from the plan query. */
  readonly requests: ReadonlyMap<SessionId, CompletionRequestState>;
  /** Polite announcement of the latest confirmed or failed change. */
  readonly announcement: string;
  readonly setCompletion: (sessionId: SessionId, completed: boolean) => Promise<CompletionOutcome>;
}

interface CompletionVariables {
  readonly sessionId: SessionId;
  readonly completed: boolean;
  readonly expectedVersion: number;
  readonly operationId: OperationId;
}

/**
 * Confirmed-state-first completion updates (assessment p.3 R-COMP-02..05; p.4 SM-08/09).
 *
 * The plan query cache is the single source of truth. A click only records a per-session
 * "saving" request; the cache changes only after the API confirms, using the authoritative
 * session and plan version from the response. A failure leaves the cache untouched. A stale
 * version (409) refetches the plan so the latest confirmed state is shown.
 */
export function useSessionCompletion(
  planId: PlanId | null,
  { createId = createOperationId }: Options = {},
): SessionCompletion {
  const api = usePlannerApi();
  const queryClient = useQueryClient();
  const [requests, setRequests] = useState<ReadonlyMap<SessionId, CompletionRequestState>>(
    () => new Map(),
  );
  const [announcement, setAnnouncement] = useState('');
  // Synchronous per-session guard: a second click in the same tick cannot start another request.
  const inFlight = useRef(new Set<SessionId>());
  const intents = useRef(new Map<SessionId, OperationIntent>());

  const { mutateAsync } = useMutation({
    mutationFn: async (variables: CompletionVariables) =>
      unwrap(
        await api.setSessionCompletion(
          variables.sessionId,
          variables.completed,
          variables.expectedVersion,
          variables.operationId,
        ),
      ),
  });

  const setRequest = useCallback((sessionId: SessionId, state: CompletionRequestState) => {
    setRequests((current) => new Map(current).set(sessionId, state));
  }, []);

  const setCompletion = useCallback(
    async (sessionId: SessionId, completed: boolean): Promise<CompletionOutcome> => {
      if (planId === null || inFlight.current.has(sessionId)) return 'ignored';
      // Read the latest confirmed session (and its version) from the cache, not a stale closure.
      const plan = queryClient.getQueryData<StudyPlan>(planQueryKey(planId));
      const session = plan?.sessions.find((s) => s.id === sessionId);
      if (!session || session.completed === completed) return 'ignored';

      const payload = { sessionId, completed, expectedVersion: session.version };
      const intent = resolveIntent(intents.current.get(sessionId) ?? null, payload, createId);
      intents.current.set(sessionId, intent);
      inFlight.current.add(sessionId);
      setRequest(sessionId, { status: 'saving', requested: completed });

      try {
        const result = await mutateAsync({ ...payload, operationId: intent.operationId });
        intents.current.set(sessionId, settleIntent(intent));
        queryClient.setQueryData<StudyPlan>(planQueryKey(planId), (current) =>
          current ? applyCompletion(current, result) : current,
        );
        setRequest(sessionId, { status: 'saved', completed: result.session.completed });
        setAnnouncement(
          `${session.title} marked ${result.session.completed ? 'complete' : 'incomplete'}.`,
        );
        return 'confirmed';
      } catch (error: unknown) {
        const apiError = toApiError(error);
        if (apiError.kind === 'conflict' && apiError.reason === 'versionMismatch') {
          intents.current.delete(sessionId);
          await queryClient.invalidateQueries({ queryKey: planQueryKey(planId) });
        }
        const message = describeCompletionError(apiError);
        setRequest(sessionId, { status: 'failed', requested: completed, message });
        setAnnouncement(`${session.title}: ${message}`);
        return 'failed';
      } finally {
        inFlight.current.delete(sessionId);
      }
    },
    [planId, queryClient, mutateAsync, createId, setRequest],
  );

  return { requests, announcement, setCompletion };
}
