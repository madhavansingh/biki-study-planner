import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { AppProviders } from '@/app/providers/AppProviders';
import { createQueryClient } from '@/app/queryClient';
import { toIsoDate } from '@/lib/calendarDate';
import type { ApiResponse, OperationId, PlannerApi, RequestOptions } from '@/services/api/types';
import { VALID_PLAN } from '@/test/fixtures/plans';

import type { PlannerInput, StudyPlan } from '../types/planner';
import { useStudyPlan } from './useStudyPlan';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const INPUT_A: PlannerInput = {
  examDate: toIsoDate('2026-12-10'),
  dailyMinutes: 120,
  subjects: ['Mathematics', 'English'],
  adjustWhenBehind: true,
};

const INPUT_B: PlannerInput = {
  examDate: toIsoDate('2026-12-10'),
  dailyMinutes: 120,
  subjects: ['Science', 'History'],
  adjustWhenBehind: true,
};

describe('useStudyPlan late-response protection (SM-13)', () => {
  it('ignores a late response from request A when cancelled or superseded by request B', async () => {
    const reqA = deferred<ApiResponse<StudyPlan>>();
    const reqB = deferred<ApiResponse<StudyPlan>>();
    const signals: AbortSignal[] = [];

    const api: PlannerApi = {
      generatePlan: vi.fn((input: PlannerInput, _op: OperationId, options?: RequestOptions) => {
        if (options?.signal) signals.push(options.signal);
        return input.subjects.includes('Mathematics') ? reqA.promise : reqB.promise;
      }),
      getPlan: vi.fn(),
      setSessionCompletion: vi.fn(),
    };

    const wrapper = ({ children }: { readonly children: ReactNode }) => (
      <AppProviders api={api} queryClient={createQueryClient()} demoDate={toIsoDate('2026-12-07')}>
        {children}
      </AppProviders>
    );

    const { result } = renderHook(() => useStudyPlan(), { wrapper });

    let promiseA!: Promise<string>;
    act(() => {
      promiseA = result.current.generate(INPUT_A);
    });
    expect(result.current.isGenerating).toBe(true);
    await waitFor(() => {
      expect(signals[0]).toBeDefined();
    });
    expect(signals[0]?.aborted).toBe(false);

    // Learner changes settings mid-flight -> cancels A
    act(() => {
      result.current.cancelStaleGeneration();
    });
    expect(signals[0]?.aborted).toBe(true);
    expect(result.current.isGenerating).toBe(false);
    expect(result.current.staleNotice).toMatch(/settings changed/i);

    // Learner starts request B
    let promiseB!: Promise<string>;
    act(() => {
      promiseB = result.current.generate(INPUT_B);
    });

    // Old request A resolves late (even with a valid plan!) -> MUST be ignored
    const planA: StudyPlan = { ...VALID_PLAN, input: INPUT_A };
    await act(async () => {
      reqA.resolve({ ok: true, data: planA });
      expect(await promiseA).toBe('ignored');
    });
    expect(result.current.plan).toBeNull();

    // Request B resolves -> confirmed!
    const planB: StudyPlan = { ...VALID_PLAN, input: INPUT_B };
    await act(async () => {
      reqB.resolve({ ok: true, data: planB });
      expect(await promiseB).toBe('confirmed');
    });
    expect(result.current.plan?.input).toEqual(INPUT_B);
    expect(result.current.activity.kind).toBe('idle');
  });

  it('aborts an in-flight request on unmount', async () => {
    const req = deferred<ApiResponse<StudyPlan>>();
    let capturedSignal: AbortSignal | undefined;
    const api: PlannerApi = {
      generatePlan: vi.fn((_input: PlannerInput, _op: OperationId, options?: RequestOptions) => {
        capturedSignal = options?.signal;
        return req.promise;
      }),
      getPlan: vi.fn(),
      setSessionCompletion: vi.fn(),
    };

    const wrapper = ({ children }: { readonly children: ReactNode }) => (
      <AppProviders api={api} queryClient={createQueryClient()} demoDate={toIsoDate('2026-12-07')}>
        {children}
      </AppProviders>
    );

    const { result, unmount } = renderHook(() => useStudyPlan(), { wrapper });
    act(() => {
      void result.current.generate(INPUT_A);
    });
    await waitFor(() => {
      expect(capturedSignal).toBeDefined();
    });
    expect(capturedSignal?.aborted).toBe(false);

    unmount();
    expect(capturedSignal?.aborted).toBe(true);
  });
});
