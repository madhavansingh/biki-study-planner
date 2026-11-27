import { createContext } from 'react';

import type { PlannerApi } from '@/services/api/types';

/** The `PlannerApi` adapter for hooks. Components never receive it directly. */
export const PlannerApiContext = createContext<PlannerApi | null>(null);
