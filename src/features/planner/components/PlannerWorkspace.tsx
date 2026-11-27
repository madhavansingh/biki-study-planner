import { useCallback } from 'react';

import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { ProgressSummary } from '@/features/progress/components/ProgressSummary';
import type { ProgressView } from '@/features/progress/types/progress';
import { useDemoDate } from '@/hooks/useDemoDate';
import { addDays } from '@/lib/calendarDate';
import { formatLongDate } from '@/lib/format';

import { CONFIGURATION_FIELD_IDS } from '../fieldIds';
import { usePlannerForm } from '../hooks/usePlannerForm';
import type { PlanAreaView } from '../types/view';
import { describeGenerateBlockers } from '../utils/formState';
import { ConfigurationPanel } from './ConfigurationPanel';
import { StudyPlanSection } from './StudyPlanSection';
import { ValidatedSubmissionNotice } from './ValidatedSubmissionNotice';
import { WorkspaceIntro } from './WorkspaceIntro';

interface PlannerWorkspaceProps {
  readonly planView: PlanAreaView;
  readonly progressView: ProgressView;
}

/**
 * The single planner workspace. Owns the configuration form; generation (Prompt 4) and
 * completion (Prompt 5) are connected in later prompts.
 */
export function PlannerWorkspace({ planView, progressView }: PlannerWorkspaceProps) {
  const demoDate = useDemoDate();
  const earliestExamDate = addDays(demoDate, 1);

  // Prompt 3 boundary: receives only validated PlannerInput. Prompt 4 replaces this with the
  // generatePlan mutation. No plan is created and nothing is sent anywhere.
  const handleValidSubmit = useCallback(() => undefined, []);

  const form = usePlannerForm({ demoDate, onValidSubmit: handleValidSubmit });

  const focusFirstField = () => {
    document.getElementById(CONFIGURATION_FIELD_IDS.examDate)?.focus();
  };

  return (
    <WorkspaceLayout
      intro={<WorkspaceIntro todayLabel={formatLongDate(demoDate)} />}
      configuration={
        <ConfigurationPanel
          draft={form.state.draft}
          visibleErrors={form.visibleErrors}
          allErrors={form.errors}
          examDateHint={`Must be after today, ${formatLongDate(demoDate)}.`}
          examDateMin={earliestExamDate}
          onExamDateChange={form.setExamDate}
          onDailyMinutesChange={form.setDailyMinutes}
          onSubjectToggle={form.toggleSubject}
          onReplanningChange={form.setAdjustWhenBehind}
          onFieldBlur={form.touchField}
          canGenerate={form.isValid && !form.isSubmitting}
          isSubmitting={form.isSubmitting}
          generateBlocker={describeGenerateBlockers(form.errors)}
          onSubmit={() => {
            void form.submit();
          }}
          statusMessage={form.state.lastSubmittedInput ? <ValidatedSubmissionNotice /> : null}
        />
      }
      summary={<ProgressSummary view={progressView} />}
      plan={<StudyPlanSection view={planView} onStart={focusFirstField} />}
    />
  );
}
