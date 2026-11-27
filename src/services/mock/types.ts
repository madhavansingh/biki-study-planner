/**
 * Dev-only mock scenario configuration (assessment p.1, p.5; docs/STATE_MATRIX.md).
 * Type-only module. Scenario fixtures and the selector arrive in Prompt 4.
 * UI components must never import from `services/mock` (CLAUDE.md rule 7).
 */

/** One scenario per reproducible state-matrix condition. */
export type ScenarioId =
  | 'happy'
  | 'slow'
  | 'emptyPlan'
  | 'timeout'
  | 'offline'
  | 'unavailable503'
  | 'rateLimited429'
  | 'malformed200'
  | 'overCapacity'
  | 'duplicateIds'
  | 'overlap'
  | 'outOfWindow'
  | 'completionFails'
  | 'versionConflict'
  | 'lostResponse'
  | 'lateResponse';

/** How often an injected failure fires before the operation succeeds. */
export type FailureMode = 'always' | 'once';

export interface ScenarioConfig {
  readonly id: ScenarioId;
  /** Short label shown in the developer scenario selector. */
  readonly label: string;
  /** State-matrix rows this scenario reproduces, e.g. ['SM-10c']. */
  readonly stateMatrixRows: readonly string[];
  /** Deterministic response delay in milliseconds (R-API-04). */
  readonly delayMs: number;
  readonly failureMode: FailureMode;
}
