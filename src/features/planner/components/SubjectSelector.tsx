import { Check } from 'lucide-react';

import { FieldError } from '@/components/ui/Field';
import { fieldDescribedBy } from '@/components/ui/fieldDescribedBy';
import { cn } from '@/lib/cn';

import { SUBJECTS } from '../constants';
import { SUBJECT_APPEARANCE } from '../subjects';
import type { Subject } from '../types/planner';

interface SubjectSelectorProps {
  readonly id: string;
  readonly selected: readonly Subject[];
  readonly onToggle: (subject: Subject) => void;
  readonly error?: string | undefined;
}

const HINT = 'Choose at least one.';

/** Checkbox group styled as subject pills. Reference: mybiki.in #planner `.sublabel`. */
export function SubjectSelector({ id, selected, onToggle, error }: SubjectSelectorProps) {
  return (
    <fieldset
      aria-describedby={fieldDescribedBy(id, HINT, error)}
      aria-invalid={error ? true : undefined}
      className="flex flex-col gap-1.5"
    >
      <legend className="mb-1.5 text-sm font-bold text-ink">Subjects</legend>
      <div className="flex flex-wrap gap-2 lg:grid lg:grid-cols-2">
        {SUBJECTS.map((subject) => {
          const isSelected = selected.includes(subject);
          const appearance = SUBJECT_APPEARANCE[subject];
          const Icon = appearance.icon;
          return (
            <label key={subject} className="group relative cursor-pointer">
              <input
                type="checkbox"
                name="subjects"
                value={subject}
                checked={isSelected}
                onChange={() => {
                  onToggle(subject);
                }}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'flex h-11 items-center gap-2 rounded-full border pr-3.5 pl-3 text-sm font-bold text-ink transition-colors duration-150 lg:gap-1.5 lg:px-3 xl:gap-2',
                  'peer-focus-visible:focus-ring-peer',
                  isSelected
                    ? cn(appearance.surfaceClass, 'border-transparent')
                    : 'border-border bg-white group-hover:bg-off-white',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'inline-flex size-5 shrink-0 items-center justify-center rounded-md border',
                    isSelected ? 'border-ink bg-ink text-white' : 'border-control-border bg-white',
                  )}
                >
                  {isSelected ? <Check className="size-3.5" strokeWidth={3} /> : null}
                </span>
                <Icon aria-hidden="true" className="size-4 shrink-0 text-ink/70" />
                <span>{subject}</span>
              </span>
            </label>
          );
        })}
      </div>
      <p id={`${id}-hint`} className="text-sm text-muted">
        {HINT}
      </p>
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </fieldset>
  );
}
