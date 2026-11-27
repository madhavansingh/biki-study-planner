import { formatDayLabel, formatDuration } from '@/lib/format';

import type { SessionId } from '../types/planner';
import type { DayPlanView } from '../types/view';
import { StudySessionCard } from './StudySessionCard';

interface DayGroupProps {
  readonly day: DayPlanView;
  readonly dailyCapacityMinutes: number;
  /** Omitted → completion controls are disabled (e.g. while a new plan is generating). */
  readonly onSessionCompletedChange?:
    ((sessionId: SessionId, completed: boolean) => void) | undefined;
}

/** Sessions for one study day. Totals are derived from the sessions shown, never stored. */
export function DayGroup({ day, dailyCapacityMinutes, onSessionCompletedChange }: DayGroupProps) {
  const dayLabel = formatDayLabel(day.date);
  const headingId = `day-${day.date}`;
  const plannedMinutes = day.sessions.reduce(
    (total, { session }) => total + session.durationMinutes,
    0,
  );
  const sessionCount = day.sessions.length;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id={headingId} className="text-base font-bold text-ink">
          {dayLabel}
        </h3>
        <p className="text-sm text-muted tabular-nums">
          {sessionCount} {sessionCount === 1 ? 'session' : 'sessions'} ·{' '}
          {formatDuration(plannedMinutes)} of {formatDuration(dailyCapacityMinutes)}
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {day.sessions.map(({ session, syncStatus, request }) => (
          <li key={session.id}>
            <StudySessionCard
              session={session}
              dayLabel={dayLabel}
              syncStatus={syncStatus}
              request={request}
              onCompletedChange={
                onSessionCompletedChange
                  ? (completed) => {
                      onSessionCompletedChange(session.id, completed);
                    }
                  : undefined
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
