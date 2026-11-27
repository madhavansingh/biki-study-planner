import { CalendarRange, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconTile } from '@/components/ui/IconTile';

import { CONFIGURATION_FIELD_IDS } from '../fieldIds';
import type { Subject } from '../types/planner';
import type { ConfigurationDraft, ConfigurationErrors } from '../types/view';
import { DailyTimeSelector } from './DailyTimeSelector';
import { ExamDateField } from './ExamDateField';
import { ReplanningToggle } from './ReplanningToggle';
import { SubjectSelector } from './SubjectSelector';

interface ConfigurationPanelProps {
  readonly draft: ConfigurationDraft;
  readonly errors?: ConfigurationErrors | undefined;
  readonly examDateHint: string;
  readonly onExamDateChange: (value: string) => void;
  readonly onDailyMinutesChange: (value: string) => void;
  readonly onSubjectToggle: (subject: Subject) => void;
  readonly onReplanningChange: (checked: boolean) => void;
  /** When set, Generate is disabled and this text explains why (R-COMP-01). */
  readonly generateDisabledReason?: string | undefined;
  readonly onGenerate?: (() => void) | undefined;
}

/** Configuration area (R-FEAT-02). Purely presentational: values and handlers come from props. */
export function ConfigurationPanel({
  draft,
  errors,
  examDateHint,
  onExamDateChange,
  onDailyMinutesChange,
  onSubjectToggle,
  onReplanningChange,
  generateDisabledReason,
  onGenerate,
}: ConfigurationPanelProps) {
  const generateDisabled = Boolean(generateDisabledReason) || !onGenerate;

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
          if (onGenerate && !generateDisabledReason) onGenerate();
        }}
        className="mt-6 flex flex-col gap-6"
      >
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
          <ExamDateField
            id={CONFIGURATION_FIELD_IDS.examDate}
            value={draft.examDate}
            onChange={onExamDateChange}
            hint={examDateHint}
            error={errors?.examDate}
          />
          <DailyTimeSelector
            id={CONFIGURATION_FIELD_IDS.dailyMinutes}
            value={draft.dailyMinutes}
            onChange={onDailyMinutesChange}
            error={errors?.dailyMinutes}
          />
        </div>
        <SubjectSelector
          id={CONFIGURATION_FIELD_IDS.subjects}
          selected={draft.subjects}
          onToggle={onSubjectToggle}
          error={errors?.subjects}
        />
        <ReplanningToggle
          id={CONFIGURATION_FIELD_IDS.replanning}
          checked={draft.adjustWhenBehind}
          onCheckedChange={onReplanningChange}
        />
        <div className="flex flex-col gap-2 border-t border-border pt-5">
          <Button
            type="submit"
            fullWidth
            disabled={generateDisabled}
            aria-describedby={generateDisabledReason ? 'generate-reason' : undefined}
            icon={<Sparkles aria-hidden="true" className="size-4" />}
          >
            Generate plan
          </Button>
          {generateDisabledReason ? (
            <p id="generate-reason" className="text-center text-sm text-muted">
              {generateDisabledReason}
            </p>
          ) : null}
        </div>
      </form>
    </Card>
  );
}
