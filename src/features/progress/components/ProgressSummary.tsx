import { CircleCheck, CircleDashed, CloudOff, Info } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

import type { ProgressView } from '../types/progress';
import { ProgressBar } from './ProgressBar';
import { ProgressStat } from './ProgressStat';

interface ProgressSummaryProps {
  readonly view: ProgressView;
}

/** Compact progress summary (R-PROG-01, R-PROG-03). Renders values; never computes or stores them. */
export function ProgressSummary({ view }: ProgressSummaryProps) {
  return (
    <Card as="section" aria-labelledby="progress-title" className="px-5 py-4 sm:px-6">
      <div aria-live="polite">
        <SummaryBody view={view} />
      </div>
    </Card>
  );
}

function SummaryHeader({ aside }: { readonly aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id="progress-title" className="text-base font-bold tracking-tight text-ink">
        Progress
      </h2>
      {aside}
    </div>
  );
}

function SummaryMessage({
  icon,
  children,
}: {
  readonly icon: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    <p className="mt-2 flex items-start gap-2 text-sm text-muted">
      <span aria-hidden="true" className="mt-0.5 shrink-0">
        {icon}
      </span>
      <span>{children}</span>
    </p>
  );
}

function SummaryBody({ view }: ProgressSummaryProps) {
  switch (view.status) {
    case 'noPlan':
      return (
        <>
          <SummaryHeader aside={<Badge>No plan yet</Badge>} />
          <SummaryMessage icon={<Info className="size-4" />}>
            Generate a study plan to start tracking your planned, completed and remaining minutes.
          </SummaryMessage>
        </>
      );
    case 'loading':
      return (
        <>
          <SummaryHeader aside={<Badge>Loading</Badge>} />
          <SummaryMessage icon={<Info className="size-4" />}>
            Loading your saved plan. Progress appears once it is confirmed.
          </SummaryMessage>
        </>
      );
    case 'unavailable':
      return (
        <>
          <SummaryHeader aside={<Badge tone="warning">Unavailable</Badge>} />
          <SummaryMessage icon={<CloudOff className="size-4" />}>
            We couldn&apos;t confirm your plan, so progress is hidden rather than shown as zero.
          </SummaryMessage>
        </>
      );
    case 'empty':
      return (
        <>
          <SummaryHeader aside={<Badge>0 sessions</Badge>} />
          <SummaryMessage icon={<Info className="size-4" />}>
            The plan was generated but contains no study sessions, so there is nothing to track.
          </SummaryMessage>
        </>
      );
    case 'ready':
      return <ReadySummary view={view} />;
  }
}

function ReadySummary({ view }: { readonly view: Extract<ProgressView, { status: 'ready' }> }) {
  const allDone = view.completedSessions === view.totalSessions;
  const notStarted = view.completedSessions === 0;

  const status = allDone ? (
    <Badge tone="success" icon={<CircleCheck aria-hidden="true" className="size-4" />}>
      All sessions done
    </Badge>
  ) : notStarted ? (
    <Badge icon={<CircleDashed aria-hidden="true" className="size-4" />}>Not started</Badge>
  ) : (
    <Badge tone="info">In progress</Badge>
  );

  return (
    <>
      <SummaryHeader aside={status} />
      <div className="mt-3 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <p className="text-2xl font-extrabold tracking-tight text-ink tabular-nums">
            {view.percentComplete}%<span className="sr-only"> of planned minutes completed</span>
          </p>
          <div className="flex-1">
            <ProgressBar
              value={view.percentComplete}
              label="Planned minutes completed"
              tone={allDone ? 'green' : 'blue'}
            />
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 sm:divide-x sm:divide-border">
          <ProgressStat label="Completed" value={String(view.completedMinutes)} unit="min" />
          <ProgressStat label="Remaining" value={String(view.remainingMinutes)} unit="min" />
          <ProgressStat label="Planned" value={String(view.plannedMinutes)} unit="min" />
          <ProgressStat
            label="Sessions completed"
            value={`${String(view.completedSessions)} of ${String(view.totalSessions)}`}
          />
        </dl>
      </div>
      {notStarted ? (
        <SummaryMessage icon={<Info className="size-4" />}>
          No sessions completed yet.
        </SummaryMessage>
      ) : allDone ? (
        <SummaryMessage icon={<CircleCheck className="size-4 text-green" />}>
          Every planned session is complete.
        </SummaryMessage>
      ) : null}
    </>
  );
}
