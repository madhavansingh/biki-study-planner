/**
 * Scenario catalogue for the dev-only selector (assessment p.1, p.5). Each is deterministic:
 * fixed delay, fixed outcome. They apply to plan generation (`POST /plans`) only.
 */
import type { ScenarioConfig, ScenarioId } from './types';

export const NORMAL_DELAY_MS = 600;
export const SLOW_DELAY_MS = 3_500;

export const SCENARIOS: readonly ScenarioConfig[] = [
  {
    id: 'normal',
    label: 'Normal success',
    description: 'Valid plan after 0.6 s. Adjustable vs fixed follows the learner switch.',
    stateMatrixRows: ['SM-04', 'SM-06'],
    delayMs: NORMAL_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'slow',
    label: 'Slow response (3.5 s)',
    description: 'Same valid plan after 3.5 s, to observe the loading state.',
    stateMatrixRows: ['SM-05'],
    delayMs: SLOW_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'emptyPlan',
    label: 'Success with no sessions',
    description: 'Valid 201 response containing zero sessions.',
    stateMatrixRows: ['SM-07'],
    delayMs: NORMAL_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'timeout',
    label: 'Timeout',
    description: 'The server never answers; the client times out after 8 s.',
    stateMatrixRows: ['SM-10a'],
    delayMs: null,
    target: 'generate',
  },
  {
    id: 'offline',
    label: 'Offline',
    description: 'The request fails as if there were no network connection.',
    stateMatrixRows: ['SM-10b'],
    delayMs: 300,
    target: 'generate',
  },
  {
    id: 'unavailable503',
    label: 'HTTP 503',
    description: 'Service unavailable. Nothing is created.',
    stateMatrixRows: ['SM-10c'],
    delayMs: NORMAL_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'unavailableOnce',
    label: 'HTTP 503 once, then success',
    description:
      'The first send of each request fails with 503; a retry with the same operation id succeeds.',
    stateMatrixRows: ['SM-10c', 'SM-10d'],
    delayMs: NORMAL_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'rateLimited429',
    label: 'HTTP 429 + Retry-After: 10',
    description: 'Too many requests, retry after 10 seconds.',
    stateMatrixRows: ['SM-11'],
    delayMs: NORMAL_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'malformed200',
    label: 'Malformed 200',
    description: 'HTTP 200 whose body breaks the schema (missing field, timezone-free time).',
    stateMatrixRows: ['SM-12a'],
    delayMs: NORMAL_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'overCapacity',
    label: 'Over-capacity 200',
    description: 'Schema-valid plan with one day above the daily limit.',
    stateMatrixRows: ['SM-12b'],
    delayMs: NORMAL_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'duplicateReplay',
    label: 'Duplicate delivery (replay)',
    description:
      'The request is delivered twice with the same operation id; the server replays one result and stores one plan.',
    stateMatrixRows: ['SM-14a'],
    delayMs: NORMAL_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'lostResponse',
    label: 'Lost response (timeout after commit)',
    description:
      'The server commits the plan, then the response is dropped before reaching the client. Retry with the same operation id replays it.',
    stateMatrixRows: ['SM-14b'],
    delayMs: NORMAL_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'operationConflict',
    label: 'Operation id reused, payload changed',
    description:
      'The transport reuses the previous operation id. Generate, change an input, generate again: HTTP 409.',
    stateMatrixRows: ['SM-14c'],
    delayMs: NORMAL_DELAY_MS,
    target: 'generate',
  },
  {
    id: 'completionFails',
    label: 'Completion save fails (503)',
    description:
      'Generation works; every "Mark complete/incomplete" request returns 503. Confirmed status and progress must not change.',
    stateMatrixRows: ['SM-09'],
    delayMs: NORMAL_DELAY_MS,
    target: 'completion',
  },
  {
    id: 'lostResponseCompletion',
    label: 'Completion lost response (timeout after commit)',
    description:
      'Completion commits on the server, then the first response is dropped. Retry replays the confirmed state.',
    stateMatrixRows: ['SM-14b'],
    delayMs: NORMAL_DELAY_MS,
    target: 'completion',
  },
];

export const DEFAULT_SCENARIO: ScenarioId = 'normal';

export function isScenarioId(value: unknown): value is ScenarioId {
  return SCENARIOS.some((scenario) => scenario.id === value);
}

export function scenarioConfig(id: ScenarioId): ScenarioConfig {
  return (
    SCENARIOS.find((scenario) => scenario.id === id) ?? ({ ...SCENARIOS[0], id } as ScenarioConfig)
  );
}
