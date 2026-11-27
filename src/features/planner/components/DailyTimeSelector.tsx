import { Minus, Plus } from 'lucide-react';
import type { ReactNode } from 'react';

import { Field } from '@/components/ui/Field';
import { fieldDescribedBy } from '@/components/ui/fieldDescribedBy';
import { cn } from '@/lib/cn';
import { formatDuration } from '@/lib/format';

import { DAILY_MINUTES } from '../constants';
import { stepDailyMinutes } from '../utils/dailyMinutes';
import { parseDailyMinutes } from '../utils/validation';

interface DailyTimeSelectorProps {
  readonly id: string;
  /** Raw text so out-of-range or partial input is preserved for validation (Prompt 3). */
  readonly value: string;
  /** `commit` is false while typing and true for steppers and presets. */
  readonly onChange: (value: string, options: { readonly commit: boolean }) => void;
  readonly onBlur: () => void;
  readonly error?: string | undefined;
}

const PRESETS: readonly { readonly minutes: number; readonly label: string }[] = [
  { minutes: 30, label: '30m' },
  { minutes: 60, label: '1h' },
  { minutes: 120, label: '2h' },
  { minutes: 180, label: '3h' },
  { minutes: 240, label: '4h' },
];

const HINT = `${String(DAILY_MINUTES.min)}–${String(DAILY_MINUTES.max)} minutes, in ${String(DAILY_MINUTES.step)}-minute steps.`;

/** Number input with ±15 steppers and quick presets (DECISIONS D-09). */
export function DailyTimeSelector({ id, value, onChange, onBlur, error }: DailyTimeSelectorProps) {
  const parsed = parseDailyMinutes(value);
  const readout = parsed === null || parsed <= 0 ? null : formatDuration(parsed);

  return (
    <Field
      id={id}
      label="Study time per day"
      hint={HINT}
      error={error}
      labelAside={
        readout ? (
          <span aria-hidden="true" className="text-sm font-bold text-blue">
            {readout}
          </span>
        ) : null
      }
    >
      <div className="flex items-stretch gap-2">
        <StepButton
          label={`Decrease by ${String(DAILY_MINUTES.step)} minutes`}
          disabled={parsed !== null && parsed <= DAILY_MINUTES.min}
          onClick={() => {
            onChange(stepDailyMinutes(value, -1), { commit: true });
          }}
        >
          <Minus aria-hidden="true" className="size-5" />
        </StepButton>
        <div className="relative min-w-0 flex-1">
          <input
            id={id}
            name="dailyMinutes"
            type="number"
            inputMode="numeric"
            min={DAILY_MINUTES.min}
            max={DAILY_MINUTES.max}
            step={DAILY_MINUTES.step}
            value={value}
            onChange={(event) => {
              onChange(event.target.value, { commit: false });
            }}
            onBlur={onBlur}
            aria-required="true"
            aria-invalid={error ? true : undefined}
            aria-describedby={fieldDescribedBy(id, HINT, error)}
            className={cn(
              'h-11 w-full rounded-control border bg-white pr-14 pl-3.5 text-base font-semibold text-ink tabular-nums',
              error ? 'border-danger' : 'border-control-border',
            )}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-muted"
          >
            min
          </span>
        </div>
        <StepButton
          label={`Increase by ${String(DAILY_MINUTES.step)} minutes`}
          disabled={parsed !== null && parsed >= DAILY_MINUTES.max}
          onClick={() => {
            onChange(stepDailyMinutes(value, 1), { commit: true });
          }}
        >
          <Plus aria-hidden="true" className="size-5" />
        </StepButton>
      </div>
      <div role="group" aria-label="Quick choices" className="grid grid-cols-5 gap-1.5">
        {PRESETS.map((preset) => {
          const selected = parsed === preset.minutes;
          return (
            <button
              key={preset.minutes}
              type="button"
              aria-pressed={selected}
              aria-label={`${formatDuration(preset.minutes)} per day`}
              onClick={() => {
                onChange(String(preset.minutes), { commit: true });
              }}
              className={cn(
                'h-11 rounded-lg border text-sm font-semibold transition-colors sm:h-9',
                selected
                  ? 'border-sky-border bg-sky text-blue'
                  : 'border-border bg-white text-muted hover:bg-off-white hover:text-ink',
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

interface StepButtonProps {
  readonly label: string;
  readonly disabled: boolean;
  readonly onClick: () => void;
  readonly children: ReactNode;
}

function StepButton({ label, disabled, onClick, children }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-control border border-control-border bg-white text-ink hover:bg-off-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
    >
      {children}
    </button>
  );
}
