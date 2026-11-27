/**
 * The selected scenario. Development builds persist it under its own key; production builds
 * always use `normal` and ignore storage, so learners can never land in a fault scenario.
 */
import { DEFAULT_SCENARIO, isScenarioId } from './scenarios';
import type { KeyValueStorage } from './store';
import type { ScenarioId } from './types';

export const SCENARIO_STORAGE_KEY = 'biki.mock.scenario.v1';

export interface ScenarioStore {
  readonly get: () => ScenarioId;
  readonly set: (id: ScenarioId) => void;
  readonly subscribe: (listener: () => void) => () => void;
}

export function createScenarioStore(storage: KeyValueStorage, enabled: boolean): ScenarioStore {
  const read = (): ScenarioId => {
    if (!enabled) return DEFAULT_SCENARIO;
    try {
      const stored = storage.getItem(SCENARIO_STORAGE_KEY);
      return isScenarioId(stored) ? stored : DEFAULT_SCENARIO;
    } catch {
      return DEFAULT_SCENARIO;
    }
  };
  let current = read();
  const listeners = new Set<() => void>();
  return {
    get: () => current,
    set(id) {
      if (!enabled) return;
      current = id;
      try {
        storage.setItem(SCENARIO_STORAGE_KEY, id);
      } catch {
        // Selection still applies for this session.
      }
      listeners.forEach((listener) => {
        listener();
      });
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
