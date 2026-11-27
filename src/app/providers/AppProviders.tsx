import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

import { PlannerApiContext } from '@/lib/plannerApiContext';
import type { PlannerApi } from '@/services/api/types';
import type { IsoDate } from '@/types/common';

import { DEMO_DATE_RESOLUTION } from '../demoDate';
import { plannerBackend } from '../plannerBackend';
import { createQueryClient } from '../queryClient';
import { DemoDateProvider } from './DemoDateProvider';

interface AppProvidersProps {
  readonly children: ReactNode;
  /** Overrides for tests; production uses the app singletons. */
  readonly api?: PlannerApi;
  readonly queryClient?: QueryClient;
  readonly demoDate?: IsoDate;
}

/** Single composition point for app-wide providers. */
export function AppProviders({ children, api, queryClient, demoDate }: AppProvidersProps) {
  const [client] = useState(() => queryClient ?? createQueryClient());
  return (
    <QueryClientProvider client={client}>
      <PlannerApiContext value={api ?? plannerBackend.api}>
        <DemoDateProvider date={demoDate ?? DEMO_DATE_RESOLUTION.date}>{children}</DemoDateProvider>
      </PlannerApiContext>
    </QueryClientProvider>
  );
}
