import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type StatePanelTone = 'neutral' | 'warning' | 'danger';

interface StatePanelProps {
  readonly icon: ReactNode;
  readonly title: string;
  readonly children?: ReactNode;
  readonly actions?: ReactNode;
  readonly tone?: StatePanelTone;
  /** `alert` for failures that need attention, `status` for neutral outcomes. */
  readonly role?: 'alert' | 'status' | undefined;
  readonly titleLevel?: 'h3' | 'p';
}

const TONE_CLASSES: Record<StatePanelTone, string> = {
  neutral: 'border-border bg-off-white',
  warning: 'border-yellow/50 bg-warning-soft',
  danger: 'border-danger/25 bg-danger-soft',
};

/** Shared layout for empty, error and notice states. */
export function StatePanel({
  icon,
  title,
  children,
  actions,
  tone = 'neutral',
  role,
  titleLevel = 'h3',
}: StatePanelProps) {
  const Title = titleLevel;
  return (
    <div
      role={role}
      className={cn(
        'flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:p-6',
        TONE_CLASSES[tone],
      )}
    >
      <div className="shrink-0">{icon}</div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Title className="text-lg font-bold tracking-tight text-ink">{title}</Title>
        {children ? <div className="text-base text-muted">{children}</div> : null}
        {actions ? <div className="mt-2 flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </div>
  );
}
