/**
 * Presentation view models. Hooks map request and plan state onto these; components only render.
 */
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

export interface SessionView {
  readonly session: StudySession;
  readonly syncStatus: SessionSyncStatus;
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
  | { readonly kind: 'loading'; readonly label: string }
  | { readonly kind: 'failed'; readonly error: ApiError; readonly during: 'generate' | 'restore' }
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
