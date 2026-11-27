import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { ProgressSummary } from '@/features/progress/components/ProgressSummary';
import type { ProgressView } from '@/features/progress/types/progress';
import { deriveProgress } from '@/features/progress/utils/deriveProgress';
import { useDemoDate } from '@/hooks/useDemoDate';
import { addDays } from '@/lib/calendarDate';
import { formatLongDate } from '@/lib/format';

import { CONFIGURATION_FIELD_IDS } from '../fieldIds';
import { usePlannerForm } from '../hooks/usePlannerForm';
import { useSessionCompletion } from '../hooks/useSessionCompletion';
import { useStudyPlan } from '../hooks/useStudyPlan';
import type { ConfigurationErrors, PlanActivity } from '../types/view';
import { describeGenerateBlockers } from '../utils/formState';
import { toPlanDisplay } from '../utils/planView';
import { ConfigurationPanel } from './ConfigurationPanel';
import { StudyPlanSection } from './StudyPlanSection';
import { WorkspaceIntro } from './WorkspaceIntro';

/**
 * The single planner workspace: configuration form → validated `PlannerInput` → `generatePlan`
 * through the API adapter → last confirmed plan → confirmed completion updates → derived progress.
 */
export function PlannerWorkspace() {
  const demoDate = useDemoDate();
  const studyPlan = useStudyPlan();
  const form = usePlannerForm({ demoDate, onValidSubmit: studyPlan.generate });
  const completion = useSessionCompletion(studyPlan.plan?.planId ?? null);

  const focusFirstField = () => {
    document.getElementById(CONFIGURATION_FIELD_IDS.examDate)?.focus();
  };

  const focusFirstInvalidField = (errors: ConfigurationErrors) => {
    if (errors.examDate) {
      document.getElementById(CONFIGURATION_FIELD_IDS.examDate)?.focus();
    } else if (errors.dailyMinutes) {
      document.getElementById(CONFIGURATION_FIELD_IDS.dailyMinutes)?.focus();
    } else if (errors.subjects) {
      document.querySelector<HTMLInputElement>('input[name="subjects"]')?.focus();
    }
  };

  const handleExamDateChange = (value: string) => {
    studyPlan.cancelStaleGeneration();
    form.setExamDate(value);
  };
  const handleDailyMinutesChange = (value: string, options: { readonly commit: boolean }) => {
    studyPlan.cancelStaleGeneration();
    form.setDailyMinutes(value, options);
  };
  const handleSubjectToggle = (subject: Parameters<typeof form.toggleSubject>[0]) => {
    studyPlan.cancelStaleGeneration();
    form.toggleSubject(subject);
  };
  const handleReplanningChange = (checked: boolean) => {
    studyPlan.cancelStaleGeneration();
    form.setAdjustWhenBehind(checked);
  };

  const planNotice =
    [studyPlan.staleNotice, studyPlan.restoreWarning, completion.pendingOpsWarning]
      .filter((n): n is string => n !== null)
      .join(' ') || null;

  return (
    <WorkspaceLayout
      intro={<WorkspaceIntro todayLabel={formatLongDate(demoDate)} />}
      configuration={
        <ConfigurationPanel
          draft={form.state.draft}
          visibleErrors={form.visibleErrors}
          allErrors={form.errors}
          examDateHint={`Must be after today, ${formatLongDate(demoDate)}.`}
          examDateMin={addDays(demoDate, 1)}
          onExamDateChange={handleExamDateChange}
          onDailyMinutesChange={handleDailyMinutesChange}
          onSubjectToggle={handleSubjectToggle}
          onReplanningChange={handleReplanningChange}
          onFieldBlur={form.touchField}
          canGenerate={
            form.isValid && !form.isSubmitting && studyPlan.blockReasonFor(form.validInput) === null
          }
          isSubmitting={form.isSubmitting}
          generateBlocker={
            describeGenerateBlockers(form.errors) ?? studyPlan.blockReasonFor(form.validInput)
          }
          statusMessage={
            form.draftRestoreWarning ? (
              <p
                role="status"
                className="rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning-ink"
              >
                {form.draftRestoreWarning}
              </p>
            ) : undefined
          }
          onSubmit={() => {
            void form.submit().then((outcome) => {
              if (outcome.status === 'invalid') focusFirstInvalidField(outcome.errors);
            });
          }}
        />
      }
      summary={
        <ProgressSummary
          view={toProgressView(studyPlan.plan?.sessions ?? null, studyPlan.activity)}
        />
      }
      plan={
        <StudyPlanSection
          view={{
            activity: studyPlan.activity,
            plan: studyPlan.plan
              ? toPlanDisplay(studyPlan.plan, completion.requests, completion.unsyncedIds)
              : null,
          }}
          notice={planNotice}
          onStart={focusFirstField}
          onRetry={() => {
            void studyPlan.retry();
          }}
          onStartFresh={() => {
            void studyPlan.startFresh();
          }}
          onSessionCompletedChange={(sessionId, completed) => {
            void completion.setCompletion(sessionId, completed);
          }}
          announcement={completion.announcement}
        />
      }
    />
  );
}

function toProgressView(
  sessions: Parameters<typeof deriveProgress>[0] | null,
  activity: PlanActivity,
): ProgressView {
  if (sessions) return deriveProgress(sessions);
  if (activity.kind === 'emptyResult') return { status: 'empty' };
  if (activity.kind === 'loading' && activity.phase === 'restore') return { status: 'loading' };
  if (activity.kind === 'failed' && activity.during === 'restore') return { status: 'unavailable' };
  return { status: 'noPlan' };
}
