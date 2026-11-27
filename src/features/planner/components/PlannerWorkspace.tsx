import { useState } from 'react';

import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { ProgressSummary } from '@/features/progress/components/ProgressSummary';
import type { ProgressView } from '@/features/progress/types/progress';
import { formatLongDate } from '@/lib/format';
import type { IsoDate } from '@/types/common';

import { DEFAULT_DEMO_DATE } from '../constants';
import { CONFIGURATION_FIELD_IDS } from '../fieldIds';
import type { Subject } from '../types/planner';
import type { ConfigurationDraft, ConfigurationErrors, PlanAreaView } from '../types/view';
import { ConfigurationPanel } from './ConfigurationPanel';
import { StudyPlanSection } from './StudyPlanSection';
import { WorkspaceIntro } from './WorkspaceIntro';

interface PlannerWorkspaceProps {
  readonly planView: PlanAreaView;
  readonly progressView: ProgressView;
  readonly configurationErrors?: ConfigurationErrors | undefined;
}

const INITIAL_DRAFT: ConfigurationDraft = {
  examDate: '',
  dailyMinutes: '120',
  subjects: [],
  adjustWhenBehind: true,
};

const DEMO_TODAY = DEFAULT_DEMO_DATE as IsoDate;

/** Prompt 2: generation is not connected, so Generate stays disabled and says why. */
const GENERATE_NOT_CONNECTED = 'Plan generation is connected in the next build stage.';

/**
 * The single planner workspace. Holds only the editable draft for now; validation (Prompt 3),
 * generation (Prompt 4) and completion (Prompt 5) are wired in later prompts.
 */
export function PlannerWorkspace({
  planView,
  progressView,
  configurationErrors,
}: PlannerWorkspaceProps) {
  const [draft, setDraft] = useState<ConfigurationDraft>(INITIAL_DRAFT);

  const toggleSubject = (subject: Subject) => {
    setDraft((current) => ({
      ...current,
      subjects: current.subjects.includes(subject)
        ? current.subjects.filter((item) => item !== subject)
        : [...current.subjects, subject],
    }));
  };

  const focusFirstField = () => {
    document.getElementById(CONFIGURATION_FIELD_IDS.examDate)?.focus();
  };

  return (
    <WorkspaceLayout
      intro={<WorkspaceIntro todayLabel={formatLongDate(DEMO_TODAY)} />}
      configuration={
        <ConfigurationPanel
          draft={draft}
          errors={configurationErrors}
          examDateHint={`Must be after ${formatLongDate(DEMO_TODAY)}.`}
          onExamDateChange={(examDate) => {
            setDraft((current) => ({ ...current, examDate }));
          }}
          onDailyMinutesChange={(dailyMinutes) => {
            setDraft((current) => ({ ...current, dailyMinutes }));
          }}
          onSubjectToggle={toggleSubject}
          onReplanningChange={(adjustWhenBehind) => {
            setDraft((current) => ({ ...current, adjustWhenBehind }));
          }}
          generateDisabledReason={GENERATE_NOT_CONNECTED}
        />
      }
      summary={<ProgressSummary view={progressView} />}
      plan={<StudyPlanSection view={planView} onStart={focusFirstField} />}
    />
  );
}
