import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useNow } from '@/hooks/useNow';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { usePlannerApi } from '@/hooks/usePlannerApi';
import { stableStringify } from '@/lib/stableStringify';
import { toApiError, unwrap } from '@/services/api/errors';
import { createOperationId } from '@/services/api/ids';
import type { OperationId } from '@/services/api/types';

import { resolveIntent, settleIntent, type OperationIntent } from '../services/operationIntent';
import {
  readPendingOpsWithStatus,
  removePendingOp,
  writePendingOp,
} from '../services/pendingOpsStorage';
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
  /** Sessions whose completion change is persisted locally but not yet confirmed by the server. */
  readonly unsyncedIds: ReadonlySet<SessionId>;
  /** Notice shown if corrupted pending completion operations had to be cleared (SM-15c). */
  readonly pendingOpsWarning: string | null;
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
 * bounded, per-session retries (p.5; DECISIONS D-42) and persistent pending-operation recovery
 * across reloads (SM-15b).
 *
 * The plan query cache is the single source of truth. A click persists the pending op before the
 * API call and only updates the cache after the API confirms, using the authoritative session and
 * plan version. Retrying the same change re-sends the same payload with the same operation id (at
 * most MAX_RETRIES times, never before a Retry-After deadline). A stale version (409) refetches
 * the plan.
 */
export function useSessionCompletion(
  planId: PlanId | null,
  { createId = createOperationId }: Options = {},
): SessionCompletion {
  const api = usePlannerApi();
  const queryClient = useQueryClient();
  const online = useOnlineStatus();
  const [initialOpsRead] = useState(() => readPendingOpsWithStatus());
  const [pendingOpsWarning] = useState<string | null>(() =>
    initialOpsRead.hadCorruptEntries
      ? 'Some unsaved session changes could not be read and were cleared.'
      : null,
  );
  const [records, setRecords] = useState<ReadonlyMap<SessionId, RequestRecord>>(() => new Map());
  const [unsyncedIds, setUnsyncedIds] = useState<ReadonlySet<SessionId>>(() => {
    const ids = new Set<SessionId>();
    for (const [sessionId, op] of initialOpsRead.ops) {
      if (planId === null || op.planId === planId) ids.add(sessionId);
    }
    return ids;
  });
  const [announcement, setAnnouncement] = useState('');
  const inFlight = useRef(new Set<SessionId>());
  const intents = useRef(new Map<SessionId, OperationIntent>());
  const reconciledPlanRef = useRef<PlanId | null>(null);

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

  const markUnsynced = useCallback((sessionId: SessionId, unsynced: boolean) => {
    setUnsyncedIds((current) => {
      if (unsynced === current.has(sessionId)) return current;
      const next = new Set(current);
      if (unsynced) next.add(sessionId);
      else next.delete(sessionId);
      return next;
    });
  }, []);

  // Reconcile persisted pending completion ops when the confirmed plan becomes available (SM-15b).
  const planData =
    planId !== null ? queryClient.getQueryData<StudyPlan>(planQueryKey(planId)) : null;
  useEffect(() => {
    if (planId === null || !planData || reconciledPlanRef.current === planId) return;
    reconciledPlanRef.current = planId;
    const persisted = readPendingOpsWithStatus().ops;
    for (const op of persisted.values()) {
      if (op.planId !== planId) continue;
      const session = planData.sessions.find((s) => s.id === op.sessionId);
      if (!session || session.completed === op.completed) {
        removePendingOp(op.sessionId);
        queueMicrotask(() => {
          markUnsynced(op.sessionId, false);
        });
        continue;
      }
      if (inFlight.current.has(op.sessionId)) continue;
      inFlight.current.add(op.sessionId);
      intents.current.set(op.sessionId, {
        operationId: op.operationId,
        payloadKey: op.payloadKey,
        settled: false,
      });
      queueMicrotask(() => {
        markUnsynced(op.sessionId, true);
        setRecord(op.sessionId, { status: 'saving', requested: op.completed, attempt: 1 });
      });
      void mutateAsync({
        sessionId: op.sessionId,
        completed: op.completed,
        expectedVersion: op.expectedVersion,
        operationId: op.operationId,
      })
        .then((result) => {
          removePendingOp(op.sessionId);
          markUnsynced(op.sessionId, false);
          intents.current.set(op.sessionId, {
            operationId: op.operationId,
            payloadKey: op.payloadKey,
            settled: true,
          });
          queryClient.setQueryData<StudyPlan>(planQueryKey(planId), (current) =>
            current ? applyCompletion(current, result) : current,
          );
          setRecord(op.sessionId, { status: 'saved', completed: result.session.completed });
          setAnnouncement(
            `${session.title} marked ${result.session.completed ? 'complete' : 'incomplete'}.`,
          );
        })
        .catch(async (error: unknown) => {
          const apiError = toApiError(error);
          if (apiError.kind === 'conflict' && apiError.reason === 'versionMismatch') {
            removePendingOp(op.sessionId);
            markUnsynced(op.sessionId, false);
            intents.current.delete(op.sessionId);
            await queryClient.invalidateQueries({ queryKey: planQueryKey(planId) });
          } else {
            markUnsynced(op.sessionId, true);
          }
          const message = describeCompletionError(apiError);
          setRecord(op.sessionId, {
            status: 'failed',
            requested: op.completed,
            message,
            failure: recordFailure(null, op.payloadKey, apiError, Date.now()),
          });
        })
        .finally(() => {
          inFlight.current.delete(op.sessionId);
        });
    }
  }, [markUnsynced, mutateAsync, planData, planId, queryClient, setRecord]);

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

      // Persist pending op BEFORE the API call so it survives reload (SM-15b).
      writePendingOp({
        operationId: intent.operationId,
        planId,
        sessionId,
        completed,
        expectedVersion: session.version,
        payloadKey: key,
      });
      markUnsynced(sessionId, true);

      inFlight.current.add(sessionId);
      setRecord(sessionId, {
        status: 'saving',
        requested: completed,
        attempt: previous ? previous.attempts + 1 : 1,
      });

      try {
        const result = await mutateAsync({ ...payload, operationId: intent.operationId });
        intents.current.set(sessionId, settleIntent(intent));
        removePendingOp(sessionId);
        markUnsynced(sessionId, false);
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
          removePendingOp(sessionId);
          markUnsynced(sessionId, false);
          intents.current.delete(sessionId);
          await queryClient.invalidateQueries({ queryKey: planQueryKey(planId) });
        } else {
          markUnsynced(sessionId, true);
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
    [planId, queryClient, records, online, mutateAsync, createId, setRecord, markUnsynced],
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

  return { requests, unsyncedIds, pendingOpsWarning, announcement, setCompletion };
}
