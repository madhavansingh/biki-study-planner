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

/** One study day: a heading and its sessions as rows in a single list (not a card per session). */
export function DayGroup({ day, dailyCapacityMinutes, onSessionCompletedChange }: DayGroupProps) {
  const dayLabel = formatDayLabel(day.date);
  const headingId = `day-${day.date}`;
  const plannedMinutes = day.sessions.reduce(
    (total, { session }) => total + session.durationMinutes,
    0,
  );
  const done = day.sessions.filter(({ session }) => session.completed).length;
  const sessionCount = day.sessions.length;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1">
        <h3 id={headingId} className="text-[15px] font-extrabold tracking-tight text-ink">
          {dayLabel}
        </h3>
        <p className="rounded-full bg-off-white px-2.5 py-0.5 text-xs font-semibold text-muted tabular-nums">
          {done} of {sessionCount} done · {formatDuration(plannedMinutes)} of{' '}
          {formatDuration(dailyCapacityMinutes)}
        </p>
      </div>
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-white shadow-xs">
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
