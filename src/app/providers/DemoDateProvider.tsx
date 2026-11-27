import type { ReactNode } from 'react';

import { DemoDateContext } from '@/lib/demoDateContext';
import type { IsoDate } from '@/types/common';

interface DemoDateProviderProps {
  readonly date: IsoDate;
  readonly children: ReactNode;
}

/** Injects the demo date. Tests can wrap components with any date. */
export function DemoDateProvider({ date, children }: DemoDateProviderProps) {
  return <DemoDateContext value={date}>{children}</DemoDateContext>;
}
