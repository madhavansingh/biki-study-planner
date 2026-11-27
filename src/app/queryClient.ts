import { QueryClient } from '@tanstack/react-query';

/**
 * Server-state defaults (assessment p.5, R-ARCH-02). Predictable by design: no automatic retries
 * (the bounded retry policy is explicit, Prompt 6), no background refetching of plans, and plans
 * are treated as fresh until the app replaces them.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: Number.POSITIVE_INFINITY,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      },
      mutations: { retry: false },
    },
  });
}
