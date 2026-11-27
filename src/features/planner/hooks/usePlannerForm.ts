import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';

import type { IsoDate } from '@/types/common';

import { readFormDraftWithStatus, writeFormDraft } from '../services/formStorage';
import type { PlannerInput, Subject } from '../types/planner';
import type { ConfigurationErrors, ConfigurationField } from '../types/view';
import {
  INITIAL_PLANNER_FORM_STATE,
  plannerFormReducer,
  selectVisibleErrors,
  type PlannerFormState,
} from '../utils/formState';
import { validatePlannerDraft } from '../utils/validation';

export type SubmitOutcome =
  | { readonly status: 'submitted'; readonly input: PlannerInput }
  | { readonly status: 'invalid'; readonly errors: ConfigurationErrors }
  | { readonly status: 'ignored'; readonly reason: 'alreadySubmitting' };

interface UsePlannerFormOptions {
  readonly demoDate: IsoDate;
  /** Receives only validated input. A returned promise keeps the form in its submitting state. */
  readonly onValidSubmit: (input: PlannerInput) => unknown;
  readonly initialState?: PlannerFormState;
}

export interface PlannerForm {
  readonly state: PlannerFormState;
  /** Every current error (used for the Generate gate and summary). */
  readonly errors: ConfigurationErrors;
  /** Errors the learner should see now (touched fields or after a submit attempt). */
  readonly visibleErrors: ConfigurationErrors;
  readonly isValid: boolean;
  /** The normalised input when the draft is valid, otherwise null. */
  readonly validInput: PlannerInput | null;
  readonly isSubmitting: boolean;
  /** Notice shown if a corrupted saved draft had to be cleared on load (SM-15c). */
  readonly draftRestoreWarning: string | null;
  readonly setExamDate: (value: string) => void;
  readonly setDailyMinutes: (value: string, options: { readonly commit: boolean }) => void;
  readonly toggleSubject: (subject: Subject) => void;
  readonly setAdjustWhenBehind: (value: boolean) => void;
  readonly touchField: (field: ConfigurationField) => void;
  /** Re-validates the current draft; never calls `onValidSubmit` with invalid input. */
  readonly submit: () => Promise<SubmitOutcome>;
}

/** Form state, validation and the submission boundary for the configuration panel. */
export function usePlannerForm({
  demoDate,
  onValidSubmit,
  initialState,
}: UsePlannerFormOptions): PlannerForm {
  const [hydration] = useState(() => (initialState ? null : readFormDraftWithStatus()));
  const resolvedInitialState: PlannerFormState =
    initialState ??
    (hydration?.status === 'ok'
      ? { ...INITIAL_PLANNER_FORM_STATE, draft: hydration.draft }
      : INITIAL_PLANNER_FORM_STATE);

  const [state, dispatch] = useReducer(plannerFormReducer, resolvedInitialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draftRestoreWarning] = useState<string | null>(() =>
    hydration?.status === 'corrupt'
      ? 'Your saved form settings could not be read, so we started with default values.'
      : null,
  );
  // Synchronous guard: a second click in the same tick cannot slip past a pending state update.
  const inFlight = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    writeFormDraft(state.draft);
  }, [state.draft]);

  const validation = useMemo(
    () => validatePlannerDraft(state.draft, demoDate),
    [state.draft, demoDate],
  );
  const errors = validation.ok ? {} : validation.errors;
  const visibleErrors = selectVisibleErrors(state, errors);

  const submit = useCallback(async (): Promise<SubmitOutcome> => {
    if (inFlight.current) return { status: 'ignored', reason: 'alreadySubmitting' };

    // Validate the draft at the moment of submission, not a cached flag (no bypass).
    const result = validatePlannerDraft(state.draft, demoDate);
    if (!result.ok) {
      dispatch({ type: 'submitAttempted' });
      return { status: 'invalid', errors: result.errors };
    }

    inFlight.current = true;
    setIsSubmitting(true);
    try {
      await onValidSubmit(result.value);
      dispatch({ type: 'submitSucceeded' });
      return { status: 'submitted', input: result.value };
    } finally {
      inFlight.current = false;
      setIsSubmitting(false);
    }
  }, [state.draft, demoDate, onValidSubmit]);

  return {
    state,
    errors,
    visibleErrors,
    isValid: validation.ok,
    validInput: validation.ok ? validation.value : null,
    isSubmitting,
    draftRestoreWarning,
    setExamDate: useCallback((value: string) => {
      dispatch({ type: 'setExamDate', value });
    }, []),
    setDailyMinutes: useCallback((value: string, { commit }: { readonly commit: boolean }) => {
      dispatch({ type: 'setDailyMinutes', value, commit });
    }, []),
    toggleSubject: useCallback((subject: Subject) => {
      dispatch({ type: 'toggleSubject', subject });
    }, []),
    setAdjustWhenBehind: useCallback((value: boolean) => {
      dispatch({ type: 'setAdjustWhenBehind', value });
    }, []),
    touchField: useCallback((field: ConfigurationField) => {
      dispatch({ type: 'touch', field });
    }, []),
    submit,
  };
}
