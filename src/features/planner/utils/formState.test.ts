import { toIsoDate } from '@/lib/calendarDate';

import {
  INITIAL_PLANNER_FORM_STATE,
  describeGenerateBlockers,
  plannerFormReducer,
  selectVisibleErrors,
  type PlannerFormState,
} from './formState';

const ALL_ERRORS = {
  examDate: 'exam',
  dailyMinutes: 'minutes',
  subjects: 'subjects',
} as const;

function apply(...actions: Parameters<typeof plannerFormReducer>[1][]): PlannerFormState {
  return actions.reduce(plannerFormReducer, INITIAL_PLANNER_FORM_STATE);
}

describe('plannerFormReducer', () => {
  it('updates one field without touching the others', () => {
    const state = apply(
      { type: 'setExamDate', value: '2026-12-14' },
      { type: 'toggleSubject', subject: 'History' },
      { type: 'setDailyMinutes', value: '25', commit: true },
    );
    expect(state.draft).toEqual({
      examDate: '2026-12-14',
      dailyMinutes: '25',
      subjects: ['History'],
      adjustWhenBehind: true,
    });
  });

  it('never mutates the previous state', () => {
    const before = apply({ type: 'toggleSubject', subject: 'Science' });
    const snapshot = structuredClone(before);
    plannerFormReducer(before, { type: 'toggleSubject', subject: 'English' });
    expect(before).toEqual(snapshot);
  });

  it('adds and removes subjects', () => {
    const state = apply(
      { type: 'toggleSubject', subject: 'Science' },
      { type: 'toggleSubject', subject: 'English' },
      { type: 'toggleSubject', subject: 'Science' },
    );
    expect(state.draft.subjects).toEqual(['English']);
  });

  it('marks typed minutes as touched only when committed', () => {
    expect(apply({ type: 'setDailyMinutes', value: '1', commit: false }).touched.dailyMinutes).toBe(
      false,
    );
    expect(apply({ type: 'setDailyMinutes', value: '45', commit: true }).touched.dailyMinutes).toBe(
      true,
    );
    expect(apply({ type: 'touch', field: 'dailyMinutes' }).touched.dailyMinutes).toBe(true);
  });

  it('clears the last submitted input as soon as the draft changes', () => {
    const submitted = apply({
      type: 'submitSucceeded',
      input: {
        examDate: toIsoDate('2026-12-14'),
        dailyMinutes: 120,
        subjects: ['Science'],
        adjustWhenBehind: true,
      },
    });
    expect(submitted.lastSubmittedInput).not.toBeNull();
    expect(
      plannerFormReducer(submitted, { type: 'setAdjustWhenBehind', value: false })
        .lastSubmittedInput,
    ).toBeNull();
  });
});

describe('selectVisibleErrors', () => {
  it('shows nothing before the learner interacts', () => {
    expect(selectVisibleErrors(INITIAL_PLANNER_FORM_STATE, ALL_ERRORS)).toEqual({});
  });

  it('shows errors only for touched fields', () => {
    const state = apply({ type: 'toggleSubject', subject: 'Science' });
    expect(selectVisibleErrors(state, ALL_ERRORS)).toEqual({ subjects: 'subjects' });
  });

  it('shows every error after a submit attempt', () => {
    const state = apply({ type: 'submitAttempted' });
    expect(selectVisibleErrors(state, ALL_ERRORS)).toEqual(ALL_ERRORS);
  });
});

describe('describeGenerateBlockers', () => {
  it('returns null when nothing blocks generation', () => {
    expect(describeGenerateBlockers({})).toBeNull();
  });

  it('lists what still needs doing, in field order', () => {
    expect(describeGenerateBlockers({ subjects: 'x', examDate: 'y' })).toBe(
      'To generate your plan, choose a valid exam date and select at least one subject.',
    );
  });
});
