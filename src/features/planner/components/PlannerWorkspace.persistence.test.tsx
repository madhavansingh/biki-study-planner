import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import type userEvent from '@testing-library/user-event';

import { asOperationId, asPlanId, asSessionId } from '@/services/api/ids';
import { createMemoryStorage } from '@/services/mock/store';
import { nth } from '@/test/fixtures/plans';
import { renderWithProviders } from '@/test/renderWithProviders';

import { CONFIRMED_PLAN_STORAGE_KEY } from '../services/confirmedPlanStorage';
import { FORM_STORAGE_KEY } from '../services/formStorage';
import {
  PENDING_OPS_STORAGE_KEY,
  readPendingOps,
  writePendingOp,
} from '../services/pendingOpsStorage';
import { PlannerWorkspace } from './PlannerWorkspace';

type User = ReturnType<typeof userEvent.setup>;

const planArea = () => screen.getByRole('region', { name: 'Your study week' });
const progress = () => screen.getByRole('region', { name: 'Progress' });
const generate = () => screen.getByRole('button', { name: /generate plan/i });

async function fillForm(user: User, examDate = '2026-12-10') {
  fireEvent.change(screen.getByLabelText('Exam date'), { target: { value: examDate } });
  await user.click(screen.getByRole('checkbox', { name: 'Mathematics' }));
  await user.click(screen.getByRole('switch'));
}

describe('PlannerWorkspace persistence, concurrency, and recovery (Prompt 7)', () => {
  it('SM-13: cancels in-flight generation when settings change and never overwrites with stale response', async () => {
    const { user } = renderWithProviders(<PlannerWorkspace />, { delayMs: 400 });
    await fillForm(user);
    await user.click(generate());

    expect(await within(planArea()).findByText('Generating your plan…')).toBeInTheDocument();

    // Edit subjects while request is still in-flight
    await user.click(screen.getByRole('checkbox', { name: 'Science' }));

    expect(
      await within(planArea()).findByText(/settings changed while generating/i),
    ).toBeInTheDocument();
    expect(generate()).toBeEnabled();

    // Generate with new settings -> succeeds with Science included
    await user.click(generate());
    const cards = await within(planArea()).findAllByRole('article');
    expect(cards.length).toBeGreaterThan(0);
    expect(within(planArea()).getAllByText('Science').length).toBeGreaterThan(0);
  });

  it('SM-14b: lostResponse times out on first send, then Retry replays the committed plan', async () => {
    const { user, backend } = renderWithProviders(<PlannerWorkspace />, {
      scenario: 'lostResponse',
      delayMs: 0,
      timeoutMs: 30,
    });
    await fillForm(user);
    await user.click(generate());

    expect(await within(planArea()).findByText(/took too long/i)).toBeInTheDocument();
    expect(backend.snapshot()).toMatchObject({ planCount: 1, replayCount: 0 });

    await user.click(within(planArea()).getByRole('button', { name: /^retry$/i }));
    const cards = await within(planArea()).findAllByRole('article');
    expect(cards.length).toBeGreaterThan(0);
    expect(backend.snapshot()).toMatchObject({ planCount: 1, replayCount: 1 });
  });

  it('SM-15a: persists form draft across reload, including raw values', async () => {
    const first = renderWithProviders(<PlannerWorkspace />);
    fireEvent.change(screen.getByLabelText('Exam date'), { target: { value: '2026-12-12' } });
    fireEvent.change(screen.getByLabelText('Study time per day'), { target: { value: '90' } });
    await first.user.click(screen.getByRole('checkbox', { name: 'History' }));
    first.unmount();

    renderWithProviders(<PlannerWorkspace />);
    expect(screen.getByLabelText('Exam date')).toHaveValue('2026-12-12');
    expect(screen.getByLabelText('Study time per day')).toHaveValue(90);
    expect(screen.getByRole('checkbox', { name: 'History' })).toBeChecked();
  });

  it('SM-15b: persists pending completion op, shows Not saved when offline/failing, and reconciles on reload', async () => {
    const storage = createMemoryStorage();
    const first = renderWithProviders(<PlannerWorkspace />, { storage });
    await fillForm(first.user);
    await first.user.click(generate());
    const cards = await within(planArea()).findAllByRole('article');
    expect(cards.length).toBeGreaterThan(0);
    first.unmount();

    // Simulate a persisted pending op before reload while completion fails
    writePendingOp({
      operationId: asOperationId('op_00000000-0000-4000-8000-000000000099'),
      planId: asPlanId('plan_0001'),
      sessionId: asSessionId('plan_0001-d1s1'),
      completed: true,
      expectedVersion: 1,
      payloadKey: '{"completed":true,"expectedVersion":1,"sessionId":"plan_0001-d1s1"}',
    });

    // Reload with completionFails: reconciliation fails, "Not saved" stays visible, progress stays 0
    const second = renderWithProviders(<PlannerWorkspace />, {
      storage,
      scenario: 'completionFails',
    });
    const secondCards = await within(planArea()).findAllByRole('article');
    expect(await within(nth(secondCards, 0)).findByText('Not saved')).toBeInTheDocument();
    expect(within(progress()).getByText('No sessions completed yet.')).toBeInTheDocument();
    second.unmount();

    // Reload with normal network: pending op reconciles automatically and clears "Not saved"
    renderWithProviders(<PlannerWorkspace />, { storage, scenario: 'normal' });
    await waitFor(async () => {
      const reconciledCards = await within(planArea()).findAllByRole('article');
      expect(within(nth(reconciledCards, 0)).getByText('Completed')).toBeInTheDocument();
    });
    expect(screen.queryByText('Not saved')).not.toBeInTheDocument();
    expect(readPendingOps().size).toBe(0);
  });

  it('SM-15c: recovers gracefully from corrupted persisted storage with calm notices', async () => {
    window.localStorage.setItem(FORM_STORAGE_KEY, '{corrupt');
    window.localStorage.setItem(CONFIRMED_PLAN_STORAGE_KEY, 'not a valid id!');
    window.localStorage.setItem(PENDING_OPS_STORAGE_KEY, 'also-corrupt');

    renderWithProviders(<PlannerWorkspace />);

    expect(await screen.findByText(/saved form settings could not be read/i)).toBeInTheDocument();
    expect(await screen.findByText(/saved plan reference could not be read/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/unsaved session changes could not be read/i),
    ).toBeInTheDocument();

    // Corrupt keys were cleared so workspace remains usable
    expect(window.localStorage.getItem(CONFIRMED_PLAN_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(PENDING_OPS_STORAGE_KEY)).toBeNull();
  });
});
