import { CalendarDays, Globe } from 'lucide-react';

interface WorkspaceIntroProps {
  /** Formatted demo "today", e.g. "Mon, 7 Dec 2026". */
  readonly todayLabel: string;
}

/** Page heading. Reference: mybiki.in section heads — eyebrow with rule, heavy tight heading, one blue phrase. */
export function WorkspaceIntro({ todayLabel }: WorkspaceIntroProps) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <p className="flex items-center gap-3 text-eyebrow text-ink uppercase">
          <span aria-hidden="true" className="h-0.5 w-8 bg-ink" />
          Study planner
        </p>
        <h1 className="mt-3 text-title text-ink lg:text-display">
          Plan your week <span className="text-blue">before the exam.</span>
        </h1>
        <p className="mt-3 text-base text-muted lg:text-[17px]">
          Choose your exam date, daily study time and subjects to build a focused week of sessions,
          then tick each one off as you go.
        </p>
      </div>
      <dl className="flex flex-wrap gap-2 text-sm">
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5">
          <CalendarDays aria-hidden="true" className="size-4 text-muted" />
          <dt className="text-muted">Today</dt>
          <dd className="font-semibold text-ink">{todayLabel}</dd>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5">
          <Globe aria-hidden="true" className="size-4 text-muted" />
          <dt className="text-muted">Time zone</dt>
          <dd className="font-semibold text-ink">IST</dd>
        </div>
      </dl>
    </div>
  );
}
