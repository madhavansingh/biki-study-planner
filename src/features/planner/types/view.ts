/**
 * Presentation view models for the plan area (Prompt 2).
 * Later prompts map real request/plan state onto these; components only render them.
 */
import type { IsoDate } from '@/types/common';

import type { SessionSyncStatus, StudySession, Subject } from './planner';

/** The learner's selections shown alongside a plan ("selected context", SM-06). */
export interface PlanContext {
  readonly examDate: IsoDate;
  readonly dailyMinutes: number;
  readonly subjects: readonly Subject[];
  readonly adjustWhenBehind: boolean;
}

export interface SessionView {
  readonly session: StudySession;
  readonly syncStatus: SessionSyncStatus;
}

export interface DayPlanView {
  readonly date: IsoDate;
  readonly sessions: readonly SessionView[];
}

/**
 * `designPreview` marks illustrative data that did not come from the planner API.
 * It is always labelled in the UI and its completion controls are inactive.
 */
export type PlanSource = 'designPreview' | 'confirmed';

export type PlanAreaView =
  | { readonly kind: 'noPlan' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'error'; readonly title: string; readonly message: string }
  | { readonly kind: 'emptyResult'; readonly context: PlanContext }
  | {
      readonly kind: 'plan';
      readonly source: PlanSource;
      readonly context: PlanContext;
      readonly days: readonly DayPlanView[];
      readonly replanningNote: string;
    };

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
