import { Clock, RotateCcw } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';
import { formatDuration, formatTime, formatTimeRange } from '@/lib/format';

import { SUBJECT_APPEARANCE } from '../subjects';
import type { SessionSyncStatus, StudySession } from '../types/planner';
import { SessionCompletionControl } from './SessionCompletionControl';
import { SubjectLabel } from './SubjectLabel';

interface StudySessionCardProps {
  readonly session: StudySession;
  readonly dayLabel: string;
  readonly syncStatus: SessionSyncStatus;
  readonly onCompletedChange?: ((completed: boolean) => void) | undefined;
}

/** One study session from the validated plan. Times are rendered in Asia/Kolkata (R-VAL-03). */
export function StudySessionCard({
  session,
  dayLabel,
  syncStatus,
  onCompletedChange,
}: StudySessionCardProps) {
  const appearance = SUBJECT_APPEARANCE[session.subject];
  const description = `${session.title}, ${session.subject}, ${dayLabel}, ${formatTime(session.startsAt)}`;

  return (
    <article
      aria-label={description}
      className={cn(
        'relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl border p-4 pl-5',
        session.completed ? 'border-green/25 bg-off-white' : 'border-border bg-white',
      )}
    >
      <span
        aria-hidden="true"
        className={cn('absolute inset-y-0 left-0 w-1.5', appearance.accentClass)}
      />
      <div className="flex items-start justify-between gap-3">
        <SubjectLabel subject={session.subject} title={session.title} />
        <span className="shrink-0 pt-0.5 text-sm font-semibold text-muted tabular-nums">
          {formatDuration(session.durationMinutes)}
        </span>
      </div>
      <p className="flex items-center gap-2 text-sm text-muted">
        <Clock aria-hidden="true" className="size-4 shrink-0" />
        <span className="tabular-nums">
          {formatTimeRange(session.startsAt, session.durationMinutes)}
        </span>
        <span className="sr-only">India Standard Time</span>
      </p>
      <p className="text-sm text-muted">{session.objective}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
        <SessionCompletionControl
          id={`session-${session.id}-completed`}
          completed={session.completed}
          sessionDescription={description}
          onCompletedChange={onCompletedChange}
        />
        <div className="flex flex-wrap gap-2">
          {session.kind === 'catchUp' ? (
            <Badge tone="info" icon={<RotateCcw aria-hidden="true" className="size-3.5" />}>
              Catch-up slot
            </Badge>
          ) : null}
          <SyncBadge status={syncStatus} />
        </div>
      </div>
    </article>
  );
}

function SyncBadge({ status }: { readonly status: SessionSyncStatus }) {
  if (status === 'saving') {
    return (
      <Badge tone="info" icon={<Spinner className="size-3.5" />}>
        Saving…
      </Badge>
    );
  }
  if (status === 'unsynced') {
    return <Badge tone="warning">Not saved</Badge>;
  }
  return null;
}
