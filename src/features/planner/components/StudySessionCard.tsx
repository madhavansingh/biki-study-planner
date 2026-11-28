import { CircleCheck, CircleDashed, RotateCcw, TriangleAlert } from 'lucide-react';

import { cn } from '@/lib/cn';
import { formatDuration, formatTime, formatTimeRange } from '@/lib/format';

import { MAX_RETRIES } from '../services/retryPolicy';
import { SUBJECT_APPEARANCE } from '../subjects';
import type { SessionSyncStatus, StudySession } from '../types/planner';
import type { CompletionRequestState } from '../types/view';
import { SessionCompletionControl } from './SessionCompletionControl';

interface StudySessionCardProps {
  readonly session: StudySession;
  readonly dayLabel: string;
  readonly syncStatus: SessionSyncStatus;
  readonly request?: CompletionRequestState;
  readonly onCompletedChange?: ((completed: boolean) => void) | undefined;
}

const IDLE: CompletionRequestState = { status: 'idle' };

/**
 * One session as a row in its day's list: when (IST) · what · status + action. The status shows
 * the *confirmed* completion; a pending or failed request is shown beside it but never changes it
 * (R-COMP-04/05). Uses container queries (`@container`) so both 768px single-column and
 * ≥1280px wide cards render a three-column row with an unwrapped time range, while 1024px sidebar
 * layouts and narrow mobile cards adapt cleanly without squeezing descriptions.
 */
export function StudySessionCard({
  session,
  dayLabel,
  syncStatus,
  request = IDLE,
  onCompletedChange,
}: StudySessionCardProps) {
  const appearance = SUBJECT_APPEARANCE[session.subject];
  const Icon = appearance.icon;
  const description = `${session.title}, ${session.subject}, ${dayLabel}, ${formatTime(session.startsAt)}`;
  const saving = request.status === 'saving' || syncStatus === 'saving';
  const effectiveRequest: CompletionRequestState =
    saving && request.status !== 'saving'
      ? { status: 'saving', requested: !session.completed, attempt: 1 }
      : request;

  return (
    <article
      aria-label={description}
      aria-busy={saving || undefined}
      className={cn(
        '@container border-l-[3px] px-4 py-4 transition-colors duration-150 sm:px-5',
        session.completed
          ? 'border-l-green bg-mint/45'
          : session.kind === 'catchUp'
            ? 'border-l-blue/60 hover:bg-off-white/50'
            : 'border-l-transparent hover:bg-off-white/50',
      )}
    >
      <div className="grid gap-x-5 gap-y-3 @lg:grid-cols-[minmax(0,1fr)_auto] @lg:items-start @xl:grid-cols-[11rem_minmax(0,1fr)_auto]">
        {/* Time & duration column (top metadata at @lg, dedicated left column at @xl) */}
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 @xl:flex-col @xl:gap-0.5">
          <p className="text-sm font-semibold whitespace-nowrap text-ink tabular-nums">
            {formatTimeRange(session.startsAt, session.durationMinutes)}
            <span className="sr-only"> India Standard Time</span>
          </p>
          <p className="text-sm whitespace-nowrap text-muted tabular-nums">
            {formatDuration(session.durationMinutes)}
          </p>
        </div>

        {/* Title, subject, catch-up pill & objective */}
        <div className="flex min-w-0 items-start gap-3 @lg:col-start-1 @lg:row-start-2 @xl:col-start-2 @xl:row-start-1">
          <span
            aria-hidden="true"
            className={cn(
              'mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink',
              appearance.surfaceClass,
            )}
          >
            <Icon className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[15px] leading-snug font-bold text-ink">{session.title}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              <span>{session.subject}</span>
              {session.kind === 'catchUp' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-sky px-2 py-0.5 text-xs font-semibold text-blue">
                  <RotateCcw aria-hidden="true" className="size-3" />
                  Catch-up slot
                </span>
              ) : null}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{session.objective}</p>
          </div>
        </div>

        {/* Status + completion control */}
        <div className="flex flex-wrap items-center justify-between gap-2 @lg:col-start-2 @lg:row-span-2 @lg:row-start-1 @lg:flex-col @lg:flex-nowrap @lg:items-end @lg:justify-start @xl:col-start-3 @xl:row-span-1">
          <div className="flex items-center justify-between gap-3 @lg:justify-end">
            <p
              className={cn(
                'flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap',
                session.completed ? 'text-green' : 'text-muted',
              )}
            >
              {session.completed ? (
                <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
              ) : (
                <CircleDashed aria-hidden="true" className="size-4 shrink-0" />
              )}
              {session.completed ? 'Completed' : 'Not done yet'}
            </p>
            {request.status === 'saved' ? (
              <p className="text-sm font-medium text-green">Saved</p>
            ) : null}
            {syncStatus === 'unsynced' ? (
              <p className="text-sm font-semibold whitespace-nowrap text-warning-ink">Not saved</p>
            ) : null}
          </div>
          <SessionCompletionControl
            completed={session.completed}
            request={effectiveRequest}
            sessionDescription={description}
            onRequest={onCompletedChange}
          />
        </div>

        {request.status === 'failed' ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger @lg:col-span-2 @xl:col-span-3"
          >
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>
              {request.message}{' '}
              <span className="text-ink">{failureNextStep(request.availability.status)}</span>
            </p>
          </div>
        ) : null}
      </div>
    </article>
  );
}

function failureNextStep(status: string): string {
  switch (status) {
    case 'available':
      return 'You can try again.';
    case 'waiting':
      return 'You can try again when the timer ends.';
    case 'offline':
      return 'You can try again once you are back online.';
    case 'exhausted':
      return `We stopped after ${String(MAX_RETRIES)} retries. Try again later.`;
    default:
      return '';
  }
}
