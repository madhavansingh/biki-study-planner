/**
 * Presentation view models. Hooks map request and plan state onto these; components only render.
 */
import type { RetryAvailability } from '@/features/planner/services/retryPolicy';
import type { ApiError } from '@/services/api/types';
import type { IsoDate, IsoDateTime } from '@/types/common';

import type {
  PlanId,
  PlannerInput,
  ReplanningOutcome,
  SessionSyncStatus,
  StudySession,
  Subject,
} from './planner';

/** Client-side status of one session's completion request (never part of confirmed state). */
export type CompletionRequestState =
  | { readonly status: 'idle' }
  | { readonly status: 'saving'; readonly requested: boolean; readonly attempt: number }
  | { readonly status: 'saved'; readonly completed: boolean }
  | {
      readonly status: 'failed';
      readonly requested: boolean;
      readonly message: string;
      readonly availability: RetryAvailability;
    };

export interface SessionView {
  /** The confirmed session exactly as the API last returned it. */
  readonly session: StudySession;
  readonly syncStatus: SessionSyncStatus;
  readonly request: CompletionRequestState;
}

export interface DayPlanView {
  readonly date: IsoDate;
  readonly sessions: readonly SessionView[];
}

/** A confirmed plan, grouped for display. Built only from a validated `StudyPlan`. */
export interface PlanDisplay {
  readonly planId: PlanId;
  readonly input: PlannerInput;
  readonly replanning: ReplanningOutcome;
  readonly generatedAt: IsoDateTime;
  readonly days: readonly DayPlanView[];
}

/** What is happening in the plan area right now, independent of the confirmed plan. */
export type PlanActivity =
  | { readonly kind: 'idle' }
  | {
      readonly kind: 'loading';
      readonly label: string;
      readonly phase: 'generate' | 'restore';
      /** 1 for the first send, 2+ for retries of the same operation. */
      readonly attempt: number;
    }
  | {
      readonly kind: 'failed';
      readonly error: ApiError;
      readonly during: 'generate' | 'restore';
      /** Sends so far for this operation (first send + retries). */
      readonly attempts: number;
      readonly availability: RetryAvailability;
    }
  | { readonly kind: 'emptyResult'; readonly input: PlannerInput; readonly note: string };

export interface PlanAreaView {
  readonly activity: PlanActivity;
  /** The last confirmed plan, kept visible through loading, failures and empty results. */
  readonly plan: PlanDisplay | null;
}

/** Subjects type re-exported for components that only need view types. */
export type { Subject };

/** The four learner inputs (assessment p.1). */
export type ConfigurationField = 'examDate' | 'dailyMinutes' | 'subjects' | 'adjustWhenBehind';

/** Field-level validation messages, produced by `validatePlannerDraft`. */
export type ConfigurationErrors = Partial<Readonly<Record<ConfigurationField, string>>>;

/** Unvalidated, learner-editable form values. `dailyMinutes` stays a string so invalid input is kept. */
export interface ConfigurationDraft {
  readonly examDate: string;
  readonly dailyMinutes: string;
  readonly subjects: readonly Subject[];
  readonly adjustWhenBehind: boolean;
}
