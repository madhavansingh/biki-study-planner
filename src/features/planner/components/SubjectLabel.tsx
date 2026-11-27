import { cn } from '@/lib/cn';

import { SUBJECT_APPEARANCE } from '../subjects';
import type { Subject } from '../types/planner';

interface SubjectLabelProps {
  readonly subject: Subject;
}

/** Subject icon tile + name. The name is always visible, so colour is never the only cue. */
export function SubjectLabel({ subject }: SubjectLabelProps) {
  const appearance = SUBJECT_APPEARANCE[subject];
  const Icon = appearance.icon;
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-ink',
          appearance.surfaceClass,
        )}
      >
        <Icon className="size-[18px]" />
      </span>
      <span className="truncate text-base font-bold text-ink">{subject}</span>
    </span>
  );
}
