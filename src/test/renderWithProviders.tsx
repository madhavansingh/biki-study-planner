import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { AppProviders } from '@/app/providers/AppProviders';
import { createQueryClient } from '@/app/queryClient';
import { toIsoDate } from '@/lib/calendarDate';
import { createMockBackend } from '@/services/mock/backend';
import { createMemoryStorage, type KeyValueStorage } from '@/services/mock/store';
import type { ScenarioId } from '@/services/mock/types';

interface Options {
  readonly demoDate?: string;
  readonly scenario?: ScenarioId;
  readonly storage?: KeyValueStorage;
  /** Delay per scenario in ms; default 0 (timeout scenario never answers). */
  readonly delayMs?: number;
  /** Client timeout in ms (default 8000). */
  readonly timeoutMs?: number;
  /** Retry-After seconds for 429 scenarios (default 10). */
  readonly retryAfterSeconds?: number;
}

/**
 * Renders with real providers and a real mock backend (in-memory storage, no artificial delay),
 * so integration tests exercise adapter → transport → server end to end.
 */
export function renderWithProviders(ui: ReactElement, options: Options = {}) {
  const demoDate = toIsoDate(options.demoDate ?? '2026-12-07');
  const backend = createMockBackend({
    storage: options.storage ?? createMemoryStorage(),
    today: demoDate,
    scenariosEnabled: true,
    delayFor: (scenario) => (scenario === 'timeout' ? null : (options.delayMs ?? 0)),
    ...(options.timeoutMs !== undefined ? { timeoutMs: options.timeoutMs } : {}),
    ...(options.retryAfterSeconds !== undefined
      ? { retryAfterSeconds: options.retryAfterSeconds }
      : {}),
  });
  backend.scenarios.set(options.scenario ?? 'normal');
  const user = userEvent.setup();
  const utils = render(
    <AppProviders api={backend.api} queryClient={createQueryClient()} demoDate={demoDate}>
      {ui}
    </AppProviders>,
  );
  return { ...utils, user, backend };
}
