import { CircleCheck, CircleDashed, Clock, RotateCcw, TriangleAlert } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import { formatDuration, formatTime, formatTimeRange } from '@/lib/format';

import { SUBJECT_APPEARANCE } from '../subjects';
import type { SessionSyncStatus, StudySession } from '../types/planner';
import type { CompletionRequestState } from '../types/view';
import { SessionCompletionControl } from './SessionCompletionControl';
import { SubjectLabel } from './SubjectLabel';

interface StudySessionCardProps {
  readonly session: StudySession;
  readonly dayLabel: string;
  readonly syncStatus: SessionSyncStatus;
  readonly request?: CompletionRequestState;
  readonly onCompletedChange?: ((completed: boolean) => void) | undefined;
}

const IDLE: CompletionRequestState = { status: 'idle' };

/**
 * One session from the confirmed plan. Status shows the *confirmed* completion; a pending or
 * failed request is shown beside it but never changes it (R-COMP-04/05). Times are IST.
 */
export function StudySessionCard({
  session,
  dayLabel,
  syncStatus,
  request = IDLE,
  onCompletedChange,
}: StudySessionCardProps) {
  const appearance = SUBJECT_APPEARANCE[session.subject];
  const description = `${session.title}, ${session.subject}, ${dayLabel}, ${formatTime(session.startsAt)}`;
  const saving = request.status === 'saving' || syncStatus === 'saving';

  return (
    <article
      aria-label={description}
      aria-busy={saving || undefined}
      className={cn(
        'relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl border p-4 pl-5',
        session.completed ? 'border-green/30 bg-mint/60' : 'border-border bg-white',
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
      <div className="flex flex-wrap items-center gap-2">
        {session.completed ? (
          <Badge tone="success" icon={<CircleCheck aria-hidden="true" className="size-4" />}>
            Completed
          </Badge>
        ) : (
          <Badge icon={<CircleDashed aria-hidden="true" className="size-4" />}>Not done yet</Badge>
        )}
        {session.kind === 'catchUp' ? (
          <Badge tone="info" icon={<RotateCcw aria-hidden="true" className="size-3.5" />}>
            Catch-up slot
          </Badge>
        ) : null}
        {syncStatus === 'unsynced' ? <Badge tone="warning">Not saved</Badge> : null}
      </div>
      {request.status === 'failed' ? (
        <p role="alert" className="flex items-start gap-1.5 text-sm font-medium text-danger">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{request.message}</span>
        </p>
      ) : null}
      {request.status === 'saved' ? (
        <p className="flex items-center gap-1.5 text-sm font-medium text-green">
          <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
          Saved
        </p>
      ) : null}
      <div className="mt-auto pt-1">
        <SessionCompletionControl
          completed={session.completed}
          saving={saving}
          sessionDescription={description}
          onRequest={onCompletedChange}
        />
      </div>
    </article>
  );
}
