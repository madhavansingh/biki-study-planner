/**
 * DEVELOPMENT-ONLY illustrative data for reviewing UI states (Prompt 2).
 * This is NOT a generated plan and NOT the mock API. It never ships in production builds and is
 * always rendered with a "Design preview" label. Replaced by scenario fixtures in Prompt 4.
 */
import type { SessionId, StudySession, Subject } from '@/features/planner/types/planner';
import type {
  ConfigurationErrors,
  DayPlanView,
  PlanAreaView,
  PlanContext,
} from '@/features/planner/types/view';
import type { ProgressView } from '@/features/progress/types/progress';
import type { IsoDate, IsoDateTime } from '@/types/common';

export type PreviewStateId =
  | 'firstVisit'
  | 'formErrors'
  | 'loading'
  | 'error'
  | 'emptyResult'
  | 'progressUnavailable'
  | 'planNotStarted'
  | 'planPartial'
  | 'planComplete';

export const PREVIEW_STATES: readonly { readonly id: PreviewStateId; readonly label: string }[] = [
  { id: 'firstVisit', label: 'First visit / no plan' },
  { id: 'formErrors', label: 'Form errors (illustrative messages)' },
  { id: 'loading', label: 'Generating / loading' },
  { id: 'error', label: 'Generation error' },
  { id: 'emptyResult', label: 'Successful response, zero sessions' },
  { id: 'progressUnavailable', label: 'Progress unavailable' },
  { id: 'planNotStarted', label: 'Plan, nothing completed' },
  { id: 'planPartial', label: 'Plan, partly completed' },
  { id: 'planComplete', label: 'Plan, fully completed' },
];

export function isPreviewStateId(value: string | null): value is PreviewStateId {
  return PREVIEW_STATES.some((state) => state.id === value);
}

export const PREVIEW_CONTEXT: PlanContext = {
  examDate: '2026-12-15' as IsoDate,
  dailyMinutes: 120,
  subjects: ['Mathematics', 'Science', 'English', 'History'],
  adjustWhenBehind: true,
};

type SessionSpec = readonly [subject: Subject, istTime: string, minutes: number];

const DAY_SPECS: readonly { readonly date: string; readonly sessions: readonly SessionSpec[] }[] = [
  {
    date: '2026-12-08',
    sessions: [
      ['Mathematics', '17:00', 45],
      ['Science', '17:45', 45],
      ['English', '18:30', 30],
    ],
  },
  {
    date: '2026-12-09',
    sessions: [
      ['History', '17:00', 45],
      ['Mathematics', '17:45', 45],
    ],
  },
  {
    date: '2026-12-10',
    sessions: [
      ['Science', '17:00', 45],
      ['English', '17:45', 45],
      ['History', '18:30', 30],
    ],
  },
  {
    date: '2026-12-11',
    sessions: [
      ['Mathematics', '17:00', 60],
      ['Science', '18:00', 45],
    ],
  },
];

type CompletionLevel = 'none' | 'partial' | 'all';

/** Number of leading sessions marked complete for the "partial" preview. */
const PARTIAL_COMPLETED_COUNT = 4;

export function buildPreviewDays(level: CompletionLevel): readonly DayPlanView[] {
  let index = 0;
  return DAY_SPECS.map(({ date, sessions }) => ({
    date: date as IsoDate,
    sessions: sessions.map(([subject, time, minutes]) => {
      const position = index;
      index += 1;
      const session: StudySession = {
        id: `preview-${date}-${time}` as SessionId,
        subject,
        startsAt: new Date(`${date}T${time}:00+05:30`).toISOString() as IsoDateTime,
        durationMinutes: minutes,
        completed: level === 'all' || (level === 'partial' && position < PARTIAL_COMPLETED_COUNT),
      };
      return { session, syncStatus: 'synced' as const };
    }),
  }));
}

/** Preview-only totals, derived from the preview sessions so the numbers always agree. */
export function summarisePreview(days: readonly DayPlanView[]): ProgressView {
  const sessions = days.flatMap((day) => day.sessions.map(({ session }) => session));
  const plannedMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const done = sessions.filter((s) => s.completed);
  const completedMinutes = done.reduce((sum, s) => sum + s.durationMinutes, 0);
  return {
    status: 'ready',
    plannedMinutes,
    completedMinutes,
    remainingMinutes: plannedMinutes - completedMinutes,
    completedSessions: done.length,
    totalSessions: sessions.length,
    isPreview: true,
  };
}

const PREVIEW_ERRORS: ConfigurationErrors = {
  examDate: 'Choose an exam date after Mon, 7 Dec 2026 (8 Dec 2026 or later).',
  dailyMinutes: 'Enter 30–240 minutes in steps of 15, for example 45 or 60.',
  subjects: 'Choose at least one subject.',
};

export interface PreviewViews {
  readonly plan: PlanAreaView;
  readonly progress: ProgressView;
  readonly errors?: ConfigurationErrors;
}

const REPLANNING_NOTE =
  'Adjust when behind is on: missed sessions would move to your next available day.';

function previewPlan(level: CompletionLevel): PreviewViews {
  const days = buildPreviewDays(level);
  return {
    plan: {
      kind: 'plan',
      source: 'designPreview',
      context: PREVIEW_CONTEXT,
      days,
      replanningNote: REPLANNING_NOTE,
    },
    progress: summarisePreview(days),
  };
}

export function getPreviewViews(id: PreviewStateId): PreviewViews {
  switch (id) {
    case 'firstVisit':
      return { plan: { kind: 'noPlan' }, progress: { status: 'noPlan' } };
    case 'formErrors':
      return { plan: { kind: 'noPlan' }, progress: { status: 'noPlan' }, errors: PREVIEW_ERRORS };
    case 'loading':
      return { plan: { kind: 'loading' }, progress: { status: 'noPlan' } };
    case 'error':
      return {
        plan: {
          kind: 'error',
          title: 'The planner is temporarily unavailable',
          message: 'We could not create your plan just now. Please try again in a moment.',
        },
        progress: { status: 'noPlan' },
      };
    case 'emptyResult':
      return {
        plan: {
          kind: 'emptyResult',
          context: { ...PREVIEW_CONTEXT, examDate: '2026-12-08' as IsoDate },
        },
        progress: { status: 'empty' },
      };
    case 'progressUnavailable':
      return {
        plan: {
          kind: 'error',
          title: 'We could not load your plan',
          message: 'Check your connection and try again.',
        },
        progress: { status: 'unavailable' },
      };
    case 'planNotStarted':
      return previewPlan('none');
    case 'planPartial':
      return previewPlan('partial');
    case 'planComplete':
      return previewPlan('all');
  }
}
