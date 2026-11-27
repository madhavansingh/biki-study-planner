/**
 * Canonical configuration form state (single source of truth for the four learner inputs).
 * Pure reducer: every update returns a new object, so it is predictable and easy to test.
 */
import type { PlannerInput, Subject } from '../types/planner';
import type { ConfigurationDraft, ConfigurationErrors, ConfigurationField } from '../types/view';

export interface PlannerFormState {
  /** Raw, possibly invalid values exactly as the learner entered them. */
  readonly draft: ConfigurationDraft;
  /** Fields the learner has interacted with; their errors become visible. */
  readonly touched: Readonly<Record<ConfigurationField, boolean>>;
  /** After a submit attempt every field's error is shown. */
  readonly submitAttempted: boolean;
  /** The validated input from the last successful submit; cleared by any later edit. */
  readonly lastSubmittedInput: PlannerInput | null;
}

export type PlannerFormAction =
  | { readonly type: 'setExamDate'; readonly value: string }
  /** `commit: false` while typing; `true` for steppers and presets. */
  | { readonly type: 'setDailyMinutes'; readonly value: string; readonly commit: boolean }
  | { readonly type: 'toggleSubject'; readonly subject: Subject }
  | { readonly type: 'setAdjustWhenBehind'; readonly value: boolean }
  | { readonly type: 'touch'; readonly field: ConfigurationField }
  | { readonly type: 'submitAttempted' }
  | { readonly type: 'submitSucceeded'; readonly input: PlannerInput };

export const INITIAL_DRAFT: ConfigurationDraft = {
  examDate: '',
  dailyMinutes: '120',
  subjects: [],
  // Matches the reference planner on mybiki.in, where the switch starts on.
  adjustWhenBehind: true,
};

export const INITIAL_PLANNER_FORM_STATE: PlannerFormState = {
  draft: INITIAL_DRAFT,
  touched: { examDate: false, dailyMinutes: false, subjects: false, adjustWhenBehind: false },
  submitAttempted: false,
  lastSubmittedInput: null,
};

function withDraft(
  state: PlannerFormState,
  patch: Partial<ConfigurationDraft>,
  touchedField?: ConfigurationField,
): PlannerFormState {
  return {
    ...state,
    draft: { ...state.draft, ...patch },
    touched: touchedField ? { ...state.touched, [touchedField]: true } : state.touched,
    lastSubmittedInput: null,
  };
}

export function plannerFormReducer(
  state: PlannerFormState,
  action: PlannerFormAction,
): PlannerFormState {
  switch (action.type) {
    case 'setExamDate':
      return withDraft(state, { examDate: action.value }, 'examDate');
    case 'setDailyMinutes':
      return withDraft(
        state,
        { dailyMinutes: action.value },
        action.commit ? 'dailyMinutes' : undefined,
      );
    case 'toggleSubject': {
      const { subjects } = state.draft;
      const next = subjects.includes(action.subject)
        ? subjects.filter((subject) => subject !== action.subject)
        : [...subjects, action.subject];
      return withDraft(state, { subjects: next }, 'subjects');
    }
    case 'setAdjustWhenBehind':
      return withDraft(state, { adjustWhenBehind: action.value }, 'adjustWhenBehind');
    case 'touch':
      return state.touched[action.field]
        ? state
        : { ...state, touched: { ...state.touched, [action.field]: true } };
    case 'submitAttempted':
      return { ...state, submitAttempted: true };
    case 'submitSucceeded':
      return { ...state, submitAttempted: false, lastSubmittedInput: action.input };
  }
}

const FIELDS: readonly ConfigurationField[] = [
  'examDate',
  'dailyMinutes',
  'subjects',
  'adjustWhenBehind',
];

/** Errors the learner should see now: touched fields, or every field after a submit attempt. */
export function selectVisibleErrors(
  state: PlannerFormState,
  errors: ConfigurationErrors,
): ConfigurationErrors {
  return Object.fromEntries(
    FIELDS.filter(
      (field) => errors[field] !== undefined && (state.submitAttempted || state.touched[field]),
    ).map((field) => [field, errors[field]]),
  );
}

const BLOCKER_TEXT: Readonly<Record<ConfigurationField, string>> = {
  examDate: 'choose a valid exam date',
  dailyMinutes: 'set a valid daily study time',
  subjects: 'select at least one subject',
  adjustWhenBehind: 'switch "Adjust future sessions" on or off',
};

/** Short guidance under a disabled Generate button, e.g. "To generate your plan, choose …". */
export function describeGenerateBlockers(errors: ConfigurationErrors): string | null {
  const blockers = FIELDS.filter((field) => errors[field] !== undefined).map(
    (field) => BLOCKER_TEXT[field],
  );
  if (blockers.length === 0) return null;
  const sentence =
    blockers.length === 1
      ? blockers[0]
      : `${blockers.slice(0, -1).join(', ')} and ${String(blockers.at(-1))}`;
  return `To generate your plan, ${String(sentence)}.`;
}
