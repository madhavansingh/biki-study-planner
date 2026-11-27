import { useContext } from 'react';

import { PlannerApiContext } from '@/lib/plannerApiContext';
import type { PlannerApi } from '@/services/api/types';

export function usePlannerApi(): PlannerApi {
  const api = useContext(PlannerApiContext);
  if (!api)
    throw new Error('usePlannerApi must be used inside <AppProviders> (no PlannerApi provided).');
  return api;
}
