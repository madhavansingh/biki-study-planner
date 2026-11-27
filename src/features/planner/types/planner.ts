/**
 * Planner domain model (assessment p.1–3; docs/TECHNICAL_ARCHITECTURE.md §4).
 * Type-only module. Validation and behaviour arrive in Prompts 3–7.
 */
import type { Brand, IsoDate, IsoDateTime } from '@/types/common';

/** The four subjects allowed by the assessment (R-CTRL-03). */
export type Subject = 'Mathematics' | 'Science' | 'English' | 'History';

export type PlanId = Brand<string, 'PlanId'>;
export type SessionId = Brand<string, 'SessionId'>;

/** Learner-provided input that drives plan generation (R-CTRL-01..04). */
export interface PlannerInput {
  /** Must be after the injectable demo date (R-VAL-02). */
  readonly examDate: IsoDate;
  /** 30–240 inclusive, multiple of 15 (R-CTRL-02). */
  readonly dailyMinutes: number;
  /** At least one, no duplicates (R-CTRL-03). */
  readonly subjects: readonly Subject[];
  /** "Adjust future sessions when I fall behind" (R-CTRL-04, R-CTRL-08). */
  readonly adjustWhenBehind: boolean;
}

/** One scheduled study block. Times are stored as instants, displayed in Asia/Kolkata (R-VAL-03). */
export interface StudySession {
  readonly id: SessionId;
  readonly subject: Subject;
  readonly startsAt: IsoDateTime;
  readonly durationMinutes: number;
  readonly completed: boolean;
}

/** Visible outcome of the replanning switch (SM-04). */
export interface ReplanningOutcome {
  readonly enabled: boolean;
  /** Learner-facing explanation of what the switch changed. Rendered as text, never HTML. */
  readonly note: string;
}

/** A confirmed plan returned by the API (≤7 study days, ≤12 sessions — R-SCOPE-01). */
export interface StudyPlan {
  readonly planId: PlanId;
  /** Incremented on every confirmed change; used as `expectedVersion` (R-API-03). */
  readonly version: number;
  /** Echo of the input that produced this plan. */
  readonly input: PlannerInput;
  readonly generatedAt: IsoDateTime;
  readonly sessions: readonly StudySession[];
  readonly replanning: ReplanningOutcome;
}

/** Arguments of `setSessionCompletion(sessionId, completed, expectedVersion, operationId)` (R-API-03). */
export interface SessionCompletionRequest {
  readonly sessionId: SessionId;
  readonly completed: boolean;
  readonly expectedVersion: number;
}

/** Confirmed result of a completion update. */
export interface SessionCompletionResult {
  readonly session: StudySession;
  /** New plan version after the update. */
  readonly version: number;
}

/** Client-side sync state of a session's completion (R-COMP-04, SM-09, SM-15). */
export type SessionSyncStatus = 'synced' | 'saving' | 'unsynced';
