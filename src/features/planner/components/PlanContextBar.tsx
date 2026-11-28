import { formatDuration, formatLongDate } from '@/lib/format';

import type { PlannerInput } from '../types/planner';

interface PlanContextBarProps {
  readonly input: PlannerInput;
}

/** The settings a plan was built from (SM-06 "selected context"), as one quiet line. */
export function PlanContextBar({ input }: PlanContextBarProps) {
  const items: readonly [string, string][] = [
    ['Exam', formatLongDate(input.examDate)],
    ['Daily time', formatDuration(input.dailyMinutes)],
    ['Subjects', input.subjects.join(', ')],
    ['Adjust when behind', input.adjustWhenBehind ? 'On' : 'Off'],
  ];
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-1.5 rounded-xl border border-border/70 bg-off-white/70 px-3.5 py-2.5 text-sm">
      {items.map(([term, value]) => (
        <div key={term} className="flex min-w-0 items-baseline gap-1.5">
          <dt className="text-xs font-medium text-muted">{term}</dt>
          <dd className="text-[13px] font-bold text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
