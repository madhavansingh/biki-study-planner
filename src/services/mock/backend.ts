/**
 * Assembles the mock backend: persisted state → server → fault-injecting transport → API adapter.
 * The app only ever receives the `api` (a `PlannerApi`); dev tools additionally get `scenarios`,
 * `snapshot`/`subscribe` and `reset`.
 */
import { createPlannerApi } from '@/services/api/adapter';
import type { PlannerApi } from '@/services/api/types';
import type { IsoDate } from '@/types/common';

import { createScenarioStore, type ScenarioStore } from './scenarioStore';
import { createMockTransport } from './scenarioTransport';
import { createMockServer, type MockServerSnapshot } from './server';
import { loadServerState, type KeyValueStorage, type LoadOutcome } from './store';
import type { ScenarioId } from './types';

export interface MockBackendOptions {
  readonly storage: KeyValueStorage;
  readonly today: IsoDate;
  /** Allow non-normal scenarios (development builds only). */
  readonly scenariosEnabled: boolean;
  readonly timeoutMs?: number;
  readonly retryAfterSeconds?: number;
  readonly delayFor?: (scenario: ScenarioId) => number | null;
}

export interface MockBackend {
  readonly api: PlannerApi;
  readonly scenarios: ScenarioStore;
  readonly loadOutcome: LoadOutcome;
  readonly snapshot: () => MockServerSnapshot;
  readonly subscribe: (listener: () => void) => () => void;
  readonly reset: () => void;
}

export function createMockBackend(options: MockBackendOptions): MockBackend {
  const loadOutcome = loadServerState(options.storage);
  const server = createMockServer({
    storage: options.storage,
    initialState: loadOutcome.state,
    today: options.today,
    ...(options.retryAfterSeconds !== undefined
      ? { retryAfterSeconds: options.retryAfterSeconds }
      : {}),
  });
  const scenarios = createScenarioStore(options.storage, options.scenariosEnabled);
  const transport = createMockTransport({
    server,
    getScenario: scenarios.get,
    ...(options.delayFor ? { delayFor: options.delayFor } : {}),
  });
  const api = createPlannerApi({
    transport,
    ...(options.timeoutMs !== undefined ? { timeoutMs: options.timeoutMs } : {}),
  });
  return {
    api,
    scenarios,
    loadOutcome,
    snapshot: server.snapshot,
    subscribe: server.subscribe,
    reset: server.reset,
  };
}
