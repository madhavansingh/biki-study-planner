import { Field } from '@/components/ui/Field';
import { fieldDescribedBy } from '@/components/ui/fieldDescribedBy';
import { cn } from '@/lib/cn';

interface ExamDateFieldProps {
  readonly id: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly onBlur: () => void;
  readonly hint: string;
  /** Earliest selectable date for the native picker (validation still enforces the rule). */
  readonly min: string;
  readonly error?: string | undefined;
}

export function ExamDateField({
  id,
  value,
  onChange,
  onBlur,
  hint,
  min,
  error,
}: ExamDateFieldProps) {
  return (
    <Field id={id} label="Exam date" hint={hint} error={error}>
      <input
        id={id}
        name="examDate"
        type="date"
        value={value}
        min={min}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        onBlur={onBlur}
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldDescribedBy(id, hint, error)}
        className={cn(
          'h-11 w-full rounded-control border bg-white px-3.5 text-base text-ink',
          error ? 'border-danger' : 'border-control-border',
        )}
      />
    </Field>
  );
}
