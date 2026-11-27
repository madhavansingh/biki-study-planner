import { BookOpen, CalendarDays, Clock, RefreshCcw } from 'lucide-react';
import type { ReactNode } from 'react';

import { formatDuration, formatLongDate } from '@/lib/format';

import type { PlanContext } from '../types/view';

interface PlanContextBarProps {
  readonly context: PlanContext;
}

/** The selections a plan was built from (SM-06 "selected context"). */
export function PlanContextBar({ context }: PlanContextBarProps) {
  return (
    <dl className="flex flex-wrap gap-2">
      <ContextItem icon={<CalendarDays className="size-4" />} term="Exam">
        {formatLongDate(context.examDate)}
      </ContextItem>
      <ContextItem icon={<Clock className="size-4" />} term="Daily time">
        {formatDuration(context.dailyMinutes)}
      </ContextItem>
      <ContextItem icon={<BookOpen className="size-4" />} term="Subjects">
        {context.subjects.join(', ')}
      </ContextItem>
      <ContextItem icon={<RefreshCcw className="size-4" />} term="Adjust when behind">
        {context.adjustWhenBehind ? 'On' : 'Off'}
      </ContextItem>
    </dl>
  );
}

interface ContextItemProps {
  readonly icon: ReactNode;
  readonly term: string;
  readonly children: ReactNode;
}

function ContextItem({ icon, term, children }: ContextItemProps) {
  return (
    <div className="flex max-w-full min-w-0 items-start gap-1.5 rounded-xl border border-border bg-off-white px-3 py-1.5 text-sm">
      <span aria-hidden="true" className="mt-0.5 text-muted">
        {icon}
      </span>
      <dt className="shrink-0 text-muted">{term}:</dt>
      <dd className="min-w-0 font-semibold text-ink">{children}</dd>
    </div>
  );
}
