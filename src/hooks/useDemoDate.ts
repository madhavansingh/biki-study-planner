import { useContext } from 'react';

import { DemoDateContext } from '@/lib/demoDateContext';
import type { IsoDate } from '@/types/common';

/** The assessment demo date. Never the operating system's date. */
export function useDemoDate(): IsoDate {
  return useContext(DemoDateContext);
}
