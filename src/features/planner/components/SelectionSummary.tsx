import { CircleCheck, CircleDashed } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { parseIsoDate } from '@/lib/calendarDate';
import { cn } from '@/lib/cn';
import { formatDuration, formatLongDate } from '@/lib/format';

import { parseDailyMinutes } from '../utils/validation';
import type { ConfigurationDraft, ConfigurationErrors, ConfigurationField } from '../types/view';

interface SelectionSummaryProps {
  readonly draft: ConfigurationDraft;
  /** All current errors, visible or not: the summary reports readiness, not error text. */
  readonly errors: ConfigurationErrors;
}

interface Row {
  readonly field: ConfigurationField;
  readonly label: string;
  readonly value: string;
}

function describeRows(draft: ConfigurationDraft, errors: ConfigurationErrors): readonly Row[] {
  const examDate = parseIsoDate(draft.examDate);
  const minutes = parseDailyMinutes(draft.dailyMinutes);
  return [
    {
      field: 'examDate',
      label: 'Exam date',
      value:
        errors.examDate === undefined && examDate
          ? formatLongDate(examDate)
          : draft.examDate === ''
            ? 'Not chosen'
            : 'Needs a later date',
    },
    {
      field: 'dailyMinutes',
      label: 'Daily time',
      value:
        errors.dailyMinutes === undefined && minutes !== null
          ? `${String(minutes)} min (${formatDuration(minutes)})`
          : draft.dailyMinutes.trim() === ''
            ? 'Not set'
            : 'Needs a valid value',
    },
    {
      field: 'subjects',
      label: 'Subjects',
      value:
        errors.subjects === undefined
          ? `${draft.subjects.join(', ')} (${String(draft.subjects.length)})`
          : 'None selected',
    },
    {
      field: 'adjustWhenBehind',
      label: 'Adjust when behind',
      value: draft.adjustWhenBehind ? 'On: adjust future sessions' : 'Off: keep original schedule',
    },
  ];
}

/** Live summary of the learner's selections (SM-02 "summary reflects selected inputs"). */
export function SelectionSummary({ draft, errors }: SelectionSummaryProps) {
  const rows = describeRows(draft, errors);
  const remaining = rows.filter((row) => errors[row.field] !== undefined).length;

  return (
    <section
      aria-labelledby="selection-summary-title"
      className="rounded-xl border border-border/70 bg-off-white/80 px-3.5 py-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="selection-summary-title" className="text-[13px] font-bold text-ink">
          Your selections
        </h3>
        {remaining === 0 ? (
          <Badge tone="success" icon={<CircleCheck aria-hidden="true" className="size-3.5" />}>
            Ready to generate
          </Badge>
        ) : (
          <Badge>
            {remaining} {remaining === 1 ? 'item' : 'items'} to complete
          </Badge>
        )}
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
        {rows.map((row) => {
          const ok = errors[row.field] === undefined;
          return (
            <div key={row.field} className="min-w-0 text-[13px] leading-snug">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
                {ok ? (
                  <CircleCheck aria-hidden="true" className="size-3.5 shrink-0 text-green" />
                ) : (
                  <CircleDashed aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
                )}
                <span>{row.label}</span>
              </dt>
              <dd className={cn('mt-0.5 pl-5 font-semibold', ok ? 'text-ink' : 'text-muted')}>
                {row.value}
                {ok ? null : <span className="sr-only"> (incomplete)</span>}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
