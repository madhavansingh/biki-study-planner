/**
 * Planner domain model (assessment p.1–3; docs/TECHNICAL_ARCHITECTURE.md §4).
 * Type-only module. Runtime shapes are enforced by `services/api/schemas.ts`.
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

/**
 * `study` = new material. `catchUp` = time reserved to absorb missed sessions; only adjustable
 * plans (switch on) contain catch-up sessions (SM-04, DECISIONS D-10).
 */
export type SessionKind = 'study' | 'catchUp';

/**
 * One scheduled study block. Instants carry an explicit offset (e.g. `+05:30`) and are displayed
 * in Asia/Kolkata (R-VAL-03).
 */
export interface StudySession {
  readonly id: SessionId;
  readonly subject: Subject;
  readonly kind: SessionKind;
  readonly title: string;
  /** Learning objective / description. Rendered as text, never HTML. */
  readonly objective: string;
  readonly startsAt: IsoDateTime;
  readonly endsAt: IsoDateTime;
  /** Must equal `endsAt − startsAt` in minutes (checked at runtime). */
  readonly durationMinutes: number;
  readonly completed: boolean;
  /** Per-session version; the `expectedVersion` of `setSessionCompletion` (DECISIONS D-32). */
  readonly version: number;
}

/** `adjustable` when "Adjust future sessions when I fall behind" is on, otherwise `fixed`. */
export type ScheduleMode = 'adjustable' | 'fixed';

/** Visible outcome of the replanning switch (SM-04). */
export interface ReplanningOutcome {
  readonly enabled: boolean;
  readonly mode: ScheduleMode;
  /** Learner-facing explanation of what the switch changed. Rendered as text, never HTML. */
  readonly note: string;
}

/** A confirmed plan returned by the API (≤7 study days, ≤12 sessions — R-SCOPE-01). */
export interface StudyPlan {
  readonly planId: PlanId;
  /** Incremented on every confirmed change to the plan or any of its sessions. */
  readonly version: number;
  /** Echo of the input that produced this plan: exam date, daily capacity, subjects, switch. */
  readonly input: PlannerInput;
  readonly generatedAt: IsoDateTime;
  /** Calendar days (IST) the plan covers, ascending, all before the exam date. */
  readonly studyDays: readonly IsoDate[];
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
  readonly planId: PlanId;
  /** The session as stored after the update (its `version` is the next `expectedVersion`). */
  readonly session: StudySession;
  /** Plan version after the update. */
  readonly planVersion: number;
}

/** Client-side sync state of a session's completion (R-COMP-04, SM-09, SM-15). */
export type SessionSyncStatus = 'synced' | 'saving' | 'unsynced';
