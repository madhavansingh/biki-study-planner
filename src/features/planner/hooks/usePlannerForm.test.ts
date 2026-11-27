import { act, renderHook } from '@testing-library/react';

import { toIsoDate } from '@/lib/calendarDate';

import type { PlannerInput } from '../types/planner';
import { usePlannerForm } from './usePlannerForm';

const DEMO_DATE = toIsoDate('2026-12-07');

function setup(onValidSubmit: (input: PlannerInput) => void | Promise<void> = vi.fn()) {
  return renderHook(() => usePlannerForm({ demoDate: DEMO_DATE, onValidSubmit }));
}

function fillValid(result: ReturnType<typeof setup>['result']) {
  act(() => {
    result.current.setExamDate('2026-12-14');
    result.current.setDailyMinutes('90', { commit: true });
    result.current.toggleSubject('History');
    result.current.toggleSubject('Mathematics');
  });
}

describe('usePlannerForm', () => {
  it('starts invalid with no visible errors', () => {
    const { result } = setup();
    expect(result.current.isValid).toBe(false);
    expect(result.current.visibleErrors).toEqual({});
  });

  it('refuses to submit invalid input and then shows every error', async () => {
    const onValidSubmit = vi.fn();
    const { result } = setup(onValidSubmit);

    let outcome: Awaited<ReturnType<typeof result.current.submit>> | undefined;
    await act(async () => {
      outcome = await result.current.submit();
    });

    expect(onValidSubmit).not.toHaveBeenCalled();
    expect(outcome?.status).toBe('invalid');
    expect(Object.keys(result.current.visibleErrors).sort()).toEqual(['examDate', 'subjects']);
  });

  it('submits a correctly typed, normalised PlannerInput', async () => {
    const onValidSubmit = vi.fn();
    const { result } = setup(onValidSubmit);
    fillValid(result);
    act(() => {
      result.current.setAdjustWhenBehind(false);
    });

    expect(result.current.isValid).toBe(true);
    await act(async () => {
      await result.current.submit();
    });

    expect(onValidSubmit).toHaveBeenCalledTimes(1);
    expect(onValidSubmit).toHaveBeenCalledWith({
      examDate: '2026-12-14',
      dailyMinutes: 90,
      subjects: ['Mathematics', 'History'],
      adjustWhenBehind: false,
    });
    expect(result.current.state.lastSubmittedInput?.dailyMinutes).toBe(90);
  });

  it('ignores a second submit while the first is still running', async () => {
    let finish: () => void = () => undefined;
    const onValidSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const { result } = setup(onValidSubmit);
    fillValid(result);

    let first: Promise<unknown> = Promise.resolve();
    let second: Awaited<ReturnType<typeof result.current.submit>> | undefined;
    await act(async () => {
      first = result.current.submit();
      second = await result.current.submit();
    });

    expect(second).toEqual({ status: 'ignored', reason: 'alreadySubmitting' });
    expect(result.current.isSubmitting).toBe(true);
    expect(onValidSubmit).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish();
      await first;
    });
    expect(result.current.isSubmitting).toBe(false);
  });

  it('keeps other values when one field is invalid and when it is corrected', () => {
    const { result } = setup();
    fillValid(result);

    act(() => {
      result.current.setDailyMinutes('50', { commit: true });
    });
    expect(result.current.visibleErrors.dailyMinutes).toMatch(/15-minute steps/);
    expect(result.current.state.draft).toMatchObject({
      examDate: '2026-12-14',
      subjects: ['History', 'Mathematics'],
      adjustWhenBehind: true,
    });

    act(() => {
      result.current.setDailyMinutes('45', { commit: true });
    });
    expect(result.current.visibleErrors).toEqual({});
    expect(result.current.isValid).toBe(true);
    expect(result.current.state.draft.examDate).toBe('2026-12-14');
  });

  it('cannot be tricked by a draft edited after validation passed', async () => {
    const onValidSubmit = vi.fn();
    const { result } = setup(onValidSubmit);
    fillValid(result);
    act(() => {
      result.current.setExamDate('2026-12-07');
    });

    await act(async () => {
      await result.current.submit();
    });
    expect(onValidSubmit).not.toHaveBeenCalled();
  });
});
