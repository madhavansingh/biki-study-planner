import type { ReactNode } from 'react';

import { DEMO_DATE_RESOLUTION } from '../demoDate';
import { DemoDateProvider } from './DemoDateProvider';

interface AppProvidersProps {
  readonly children: ReactNode;
}

/**
 * Single composition point for app-wide providers.
 * Server state (React Query) is added in Prompt 4.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return <DemoDateProvider date={DEMO_DATE_RESOLUTION.date}>{children}</DemoDateProvider>;
}
