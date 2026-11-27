/**
 * The app's single backend instance: the in-browser mock behind the typed adapter.
 * Scenarios are enabled only in development builds (assessment p.5).
 */
import { createMemoryStorage, type KeyValueStorage } from '@/services/mock/store';
import { createMockBackend } from '@/services/mock/backend';

import { DEMO_DATE_RESOLUTION } from './demoDate';

function browserStorage(): KeyValueStorage {
  try {
    const probe = '__biki_storage_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    console.warn('[planner] localStorage is unavailable; data will not survive a reload.');
    return createMemoryStorage();
  }
}

export const plannerBackend = createMockBackend({
  storage: browserStorage(),
  today: DEMO_DATE_RESOLUTION.date,
  scenariosEnabled: import.meta.env.DEV,
});
