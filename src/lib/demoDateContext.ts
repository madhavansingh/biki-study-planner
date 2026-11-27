import { createContext } from 'react';

import type { IsoDate } from '@/types/common';

import { FALLBACK_DEMO_DATE } from './calendarDate';

/**
 * The injectable "today" for the whole app (assessment p.2). Defaults to 7 Dec 2026 so
 * components rendered without a provider (e.g. isolated tests) still use the assessment date.
 */
export const DemoDateContext = createContext<IsoDate>(FALLBACK_DEMO_DATE);
