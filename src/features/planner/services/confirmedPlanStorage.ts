/**
 * Client-side pointer to the last confirmed plan (its id only). The plan itself lives in the
 * mock-server store and is re-fetched and re-validated with `getPlan` on load. Kept apart from
 * the unsynced form draft (assessment p.5).
 */
import { asPlanId, isValidId } from '@/services/api/ids';

import type { PlanId } from '../types/planner';

export const CONFIRMED_PLAN_STORAGE_KEY = 'biki.planner.confirmedPlanId.v1';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): Store | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function readConfirmedPlanId(storage: Store | null = defaultStorage()): PlanId | null {
  try {
    const raw = storage?.getItem(CONFIRMED_PLAN_STORAGE_KEY) ?? null;
    return isValidId(raw) ? asPlanId(raw) : null;
  } catch {
    return null;
  }
}

export function writeConfirmedPlanId(
  planId: PlanId,
  storage: Store | null = defaultStorage(),
): void {
  try {
    storage?.setItem(CONFIRMED_PLAN_STORAGE_KEY, planId);
  } catch (error: unknown) {
    console.warn('[planner] Could not remember the confirmed plan id.', error);
  }
}

export function clearConfirmedPlanId(storage: Store | null = defaultStorage()): void {
  try {
    storage?.removeItem(CONFIRMED_PLAN_STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}
