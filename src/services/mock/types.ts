/**
 * Mock backend types (assessment p.1, p.5). UI components must never import from
 * `services/mock` (CLAUDE.md rule 7; enforced by ESLint `no-restricted-imports`).
 */
import type { StudyPlan } from '@/features/planner/types/planner';
import type { HttpMethod, HttpResponse } from '@/services/api/transport';

/**
 * Scenarios selectable in the dev-only scenario selector. Each targets one request type
 * (generation or completion); every other request behaves normally (DECISIONS D-36).
 * Adjustable vs fixed schedules are not scenarios: the learner's switch selects them.
 */
export type ScenarioId =
  | 'normal'
  | 'slow'
  | 'emptyPlan'
  | 'timeout'
  | 'offline'
  | 'unavailable503'
  | 'unavailableOnce'
  | 'rateLimited429'
  | 'malformed200'
  | 'overCapacity'
  | 'duplicateReplay'
  | 'lostResponse'
  | 'operationConflict'
  | 'completionFails'
  | 'lostResponseCompletion';

/** Which request a scenario applies to; every other request behaves normally. */
export type ScenarioTarget = 'generate' | 'completion';

export interface ScenarioConfig {
  readonly id: ScenarioId;
  /** Short label shown in the developer scenario selector. */
  readonly label: string;
  /** What the reviewer should expect to see. */
  readonly description: string;
  /** State-matrix rows this scenario reproduces, e.g. ['SM-10c']. */
  readonly stateMatrixRows: readonly string[];
  /** Deterministic response delay in ms; `null` = never answers (client timeout fires). */
  readonly delayMs: number | null;
  readonly target: ScenarioTarget;
}

/** Stored result of an idempotent operation, replayed for the same id + payload (R-API-06). */
export interface OperationRecord {
  readonly method: HttpMethod;
  readonly path: string;
  /** `stableStringify` of the request payload. */
  readonly payloadKey: string;
  readonly response: HttpResponse;
}

/** Everything the mock backend persists. Separate from the learner's unsynced form state. */
export interface MockServerState {
  readonly schemaVersion: 1;
  readonly nextPlanSeq: number;
  readonly plans: Readonly<Record<string, StudyPlan>>;
  readonly operations: Readonly<Record<string, OperationRecord>>;
  /** How many requests were answered from an operation record (dev tools evidence). */
  readonly replayCount: number;
}
