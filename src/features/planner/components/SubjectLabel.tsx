import { cn } from '@/lib/cn';

import { SUBJECT_APPEARANCE } from '../subjects';
import type { Subject } from '../types/planner';

interface SubjectLabelProps {
  readonly subject: Subject;
  readonly title: string;
}

/** Subject icon tile + session title + subject name. Colour is never the only cue. */
export function SubjectLabel({ subject, title }: SubjectLabelProps) {
  const appearance = SUBJECT_APPEARANCE[subject];
  const Icon = appearance.icon;
  return (
    <span className="flex min-w-0 items-start gap-2.5">
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-ink',
          appearance.surfaceClass,
        )}
      >
        <Icon className="size-[18px]" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-base leading-snug font-bold text-ink">{title}</span>
        <span className="text-sm text-muted">{subject}</span>
      </span>
    </span>
  );
}
