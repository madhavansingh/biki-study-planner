import type { ReactNode } from 'react';

interface AppProvidersProps {
  readonly children: ReactNode;
}

/**
 * Single composition point for app-wide providers.
 * Server-state (React Query) and the injectable demo clock are added in later prompts.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return <>{children}</>;
}
