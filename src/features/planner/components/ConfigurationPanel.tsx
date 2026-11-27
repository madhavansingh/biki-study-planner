import { CalendarRange, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconTile } from '@/components/ui/IconTile';
import { Spinner } from '@/components/ui/Spinner';

import { CONFIGURATION_FIELD_IDS } from '../fieldIds';
import type { Subject } from '../types/planner';
import type { ConfigurationDraft, ConfigurationErrors, ConfigurationField } from '../types/view';
import { DailyTimeSelector } from './DailyTimeSelector';
import { ExamDateField } from './ExamDateField';
import { ReplanningToggle } from './ReplanningToggle';
import { SelectionSummary } from './SelectionSummary';
import { SubjectSelector } from './SubjectSelector';

interface ConfigurationPanelProps {
  readonly draft: ConfigurationDraft;
  /** Errors to display inline (touched fields, or all after a submit attempt). */
  readonly visibleErrors: ConfigurationErrors;
  /** Every current error; drives the selection summary. */
  readonly allErrors: ConfigurationErrors;
  readonly examDateHint: string;
  readonly examDateMin: string;
  readonly onExamDateChange: (value: string) => void;
  readonly onDailyMinutesChange: (value: string, options: { readonly commit: boolean }) => void;
  readonly onSubjectToggle: (subject: Subject) => void;
  readonly onReplanningChange: (checked: boolean) => void;
  readonly onFieldBlur: (field: ConfigurationField) => void;
  /** Generate is enabled only when the form is valid and nothing is submitting (R-COMP-01). */
  readonly canGenerate: boolean;
  readonly isSubmitting: boolean;
  /** Explains why Generate is unavailable, e.g. which fields still need attention. */
  readonly generateBlocker: string | null;
  readonly onSubmit: () => void;
  /** Optional status shown under the Generate button. */
  readonly statusMessage?: ReactNode;
}

const REASON_ID = 'generate-reason';

/** Configuration area (R-FEAT-02). Presentational: state and validation live in `usePlannerForm`. */
export function ConfigurationPanel({
  draft,
  visibleErrors,
  allErrors,
  examDateHint,
  examDateMin,
  onExamDateChange,
  onDailyMinutesChange,
  onSubjectToggle,
  onReplanningChange,
  onFieldBlur,
  canGenerate,
  isSubmitting,
  generateBlocker,
  onSubmit,
  statusMessage,
}: ConfigurationPanelProps) {
  const reason = isSubmitting ? 'Checking your settings…' : generateBlocker;

  return (
    <Card as="section" aria-labelledby="configuration-title" className="p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <IconTile>
          <CalendarRange className="size-5" />
        </IconTile>
        <div>
          <h2 id="configuration-title" className="text-lg font-bold tracking-tight text-ink">
            Build your study week
          </h2>
          <p className="text-sm text-muted">All fields are required.</p>
        </div>
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="mt-6 flex flex-col gap-6"
      >
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
          <ExamDateField
            id={CONFIGURATION_FIELD_IDS.examDate}
            value={draft.examDate}
            min={examDateMin}
            onChange={onExamDateChange}
            onBlur={() => {
              onFieldBlur('examDate');
            }}
            hint={examDateHint}
            error={visibleErrors.examDate}
          />
          <DailyTimeSelector
            id={CONFIGURATION_FIELD_IDS.dailyMinutes}
            value={draft.dailyMinutes}
            onChange={onDailyMinutesChange}
            onBlur={() => {
              onFieldBlur('dailyMinutes');
            }}
            error={visibleErrors.dailyMinutes}
          />
        </div>
        <SubjectSelector
          id={CONFIGURATION_FIELD_IDS.subjects}
          selected={draft.subjects}
          onToggle={onSubjectToggle}
          error={visibleErrors.subjects}
        />
        <ReplanningToggle
          id={CONFIGURATION_FIELD_IDS.replanning}
          checked={draft.adjustWhenBehind}
          onCheckedChange={onReplanningChange}
        />
        <SelectionSummary draft={draft} errors={allErrors} />
        <div className="flex flex-col gap-3 border-t border-border pt-5">
          <Button
            type="submit"
            fullWidth
            disabled={!canGenerate}
            aria-describedby={reason ? REASON_ID : undefined}
            icon={
              isSubmitting ? (
                <Spinner className="size-4" />
              ) : (
                <Sparkles aria-hidden="true" className="size-4" />
              )
            }
          >
            Generate plan
          </Button>
          {reason ? (
            <p id={REASON_ID} className="text-center text-sm text-muted">
              {reason}
            </p>
          ) : null}
          {statusMessage}
        </div>
      </form>
    </Card>
  );
}
