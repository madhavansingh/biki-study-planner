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
    <Card as="section" aria-labelledby="progress-title" className="p-5 sm:p-6">
      <div aria-live="polite">
        <SummaryBody view={view} />
      </div>
    </Card>
  );
}

function SummaryHeader({ aside }: { readonly aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id="progress-title" className="text-lg font-bold tracking-tight text-ink">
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
    <p className="mt-3 flex items-start gap-2 text-base text-muted">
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
          <SummaryMessage icon={<Info className="size-5" />}>
            Your planned, completed and remaining minutes will appear here once you have a plan.
          </SummaryMessage>
        </>
      );
    case 'unavailable':
      return (
        <>
          <SummaryHeader aside={<Badge tone="warning">Unavailable</Badge>} />
          <SummaryMessage icon={<CloudOff className="size-5" />}>
            We couldn&apos;t confirm your plan, so progress is hidden rather than shown as zero.
          </SummaryMessage>
        </>
      );
    case 'empty':
      return (
        <>
          <SummaryHeader aside={<Badge>0 sessions</Badge>} />
          <dl className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
            <ProgressStat label="Planned" value="0" unit="min" />
            <ProgressStat label="Completed" value="0" unit="min" />
            <ProgressStat label="Remaining" value="0" unit="min" />
            <ProgressStat label="Sessions done" value="0 of 0" />
          </dl>
          <SummaryMessage icon={<Info className="size-5" />}>
            This plan has no sessions, so there is nothing to track yet.
          </SummaryMessage>
        </>
      );
    case 'ready':
      return <ReadySummary view={view} />;
  }
}

function ReadySummary({ view }: { readonly view: Extract<ProgressView, { status: 'ready' }> }) {
  const percent =
    view.plannedMinutes > 0 ? Math.round((view.completedMinutes / view.plannedMinutes) * 100) : 0;
  const allDone = view.totalSessions > 0 && view.completedSessions === view.totalSessions;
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
      <SummaryHeader
        aside={
          <div className="flex items-center gap-2">
            {view.isPreview ? <Badge tone="warning">Preview data</Badge> : null}
            {status}
          </div>
        }
      />
      <div className="mt-4 flex items-center gap-4">
        <p className="text-3xl font-extrabold tracking-tight text-ink tabular-nums">
          {percent}%<span className="sr-only"> of planned minutes completed</span>
        </p>
        <div className="flex-1">
          <ProgressBar
            value={percent}
            label="Planned minutes completed"
            tone={allDone ? 'green' : 'blue'}
          />
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
        <ProgressStat label="Planned" value={String(view.plannedMinutes)} unit="min" />
        <ProgressStat label="Completed" value={String(view.completedMinutes)} unit="min" />
        <ProgressStat label="Remaining" value={String(view.remainingMinutes)} unit="min" />
        <ProgressStat
          label="Sessions done"
          value={`${String(view.completedSessions)} of ${String(view.totalSessions)}`}
        />
      </dl>
    </>
  );
}
