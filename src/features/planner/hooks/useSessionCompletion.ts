import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useRef, useState } from 'react';

import { useNow } from '@/hooks/useNow';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { usePlannerApi } from '@/hooks/usePlannerApi';
import { stableStringify } from '@/lib/stableStringify';
import { toApiError, unwrap } from '@/services/api/errors';
import { createOperationId } from '@/services/api/ids';
import type { OperationId } from '@/services/api/types';

import { resolveIntent, settleIntent, type OperationIntent } from '../services/operationIntent';
import { recordFailure, retryAvailability, type FailureRecord } from '../services/retryPolicy';
import type { PlanId, SessionId, StudyPlan } from '../types/planner';
import type { CompletionRequestState } from '../types/view';
import { applyCompletion } from '../utils/applyCompletion';
import { describeCompletionError } from '../utils/completionErrorCopy';
import { planQueryKey } from './useStudyPlan';

export type CompletionOutcome = 'confirmed' | 'failed' | 'ignored' | 'blocked';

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

type RequestRecord =
  | { readonly status: 'saving'; readonly requested: boolean; readonly attempt: number }
  | { readonly status: 'saved'; readonly completed: boolean }
  | {
      readonly status: 'failed';
      readonly requested: boolean;
      readonly message: string;
      readonly failure: FailureRecord;
    };

/**
 * Confirmed-state-first completion updates (assessment p.3 R-COMP-02..05; p.4 SM-08/09) with
 * bounded, per-session retries (p.5; DECISIONS D-42).
 *
 * The plan query cache is the single source of truth. A click only records a per-session request
 * state; the cache changes only after the API confirms, using the authoritative session and plan
 * version. Retrying the same change re-sends the same payload with the same operation id (at most
 * MAX_RETRIES times, never before a Retry-After deadline). A stale version (409) refetches the plan.
 */
export function useSessionCompletion(
  planId: PlanId | null,
  { createId = createOperationId }: Options = {},
): SessionCompletion {
  const api = usePlannerApi();
  const queryClient = useQueryClient();
  const online = useOnlineStatus();
  const [records, setRecords] = useState<ReadonlyMap<SessionId, RequestRecord>>(() => new Map());
  const [announcement, setAnnouncement] = useState('');
  const inFlight = useRef(new Set<SessionId>());
  const intents = useRef(new Map<SessionId, OperationIntent>());

  const nextDeadline = useMemo(() => {
    const deadlines = [...records.values()].flatMap((r) =>
      r.status === 'failed' && r.failure.notBefore !== null ? [r.failure.notBefore] : [],
    );
    return deadlines.length > 0 ? Math.max(...deadlines) : null;
  }, [records]);
  const now = useNow(nextDeadline);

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

  const setRecord = useCallback((sessionId: SessionId, record: RequestRecord) => {
    setRecords((current) => new Map(current).set(sessionId, record));
  }, []);

  const setCompletion = useCallback(
    async (sessionId: SessionId, completed: boolean): Promise<CompletionOutcome> => {
      if (planId === null || inFlight.current.has(sessionId)) return 'ignored';
      // Read the latest confirmed session (and its version) from the cache, not a stale closure.
      const plan = queryClient.getQueryData<StudyPlan>(planQueryKey(planId));
      const session = plan?.sessions.find((s) => s.id === sessionId);
      if (!session || session.completed === completed) return 'ignored';

      const payload = { sessionId, completed, expectedVersion: session.version };
      const key = stableStringify(payload);
      const existing = records.get(sessionId);
      const previous =
        existing?.status === 'failed' && existing.failure.operationKey === key
          ? existing.failure
          : null;
      if (previous && retryAvailability(previous, Date.now(), online).status !== 'available') {
        return 'blocked';
      }

      const intent = resolveIntent(intents.current.get(sessionId) ?? null, payload, createId);
      intents.current.set(sessionId, intent);
      inFlight.current.add(sessionId);
      setRecord(sessionId, {
        status: 'saving',
        requested: completed,
        attempt: previous ? previous.attempts + 1 : 1,
      });

      try {
        const result = await mutateAsync({ ...payload, operationId: intent.operationId });
        intents.current.set(sessionId, settleIntent(intent));
        queryClient.setQueryData<StudyPlan>(planQueryKey(planId), (current) =>
          current ? applyCompletion(current, result) : current,
        );
        setRecord(sessionId, { status: 'saved', completed: result.session.completed });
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
        setRecord(sessionId, {
          status: 'failed',
          requested: completed,
          message,
          failure: recordFailure(previous, key, apiError, Date.now()),
        });
        setAnnouncement(`${session.title}: ${message}`);
        return 'failed';
      } finally {
        inFlight.current.delete(sessionId);
      }
    },
    [planId, queryClient, records, online, mutateAsync, createId, setRecord],
  );

  const requests = useMemo(
    () =>
      new Map<SessionId, CompletionRequestState>(
        [...records].map(([id, record]) => [
          id,
          record.status === 'failed'
            ? {
                status: 'failed',
                requested: record.requested,
                message: record.message,
                availability: retryAvailability(record.failure, now, online),
              }
            : record,
        ]),
      ),
    [records, now, online],
  );

  return { requests, announcement, setCompletion };
}
