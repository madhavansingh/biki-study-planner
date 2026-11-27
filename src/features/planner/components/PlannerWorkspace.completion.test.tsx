import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import type userEvent from '@testing-library/user-event';

import { nth, parentOf } from '@/test/fixtures/plans';
import { renderWithProviders } from '@/test/renderWithProviders';
import { asOperationId, asPlanId } from '@/services/api/ids';
import type { PlannerApi } from '@/services/api/types';
import { createMemoryStorage } from '@/services/mock/store';

import type { StudyPlan } from '../types/planner';
import { PlannerWorkspace } from './PlannerWorkspace';

type User = ReturnType<typeof userEvent.setup>;

const planArea = () => screen.getByRole('region', { name: 'Your study week' });
const progress = () => screen.getByRole('region', { name: 'Progress' });
const cards = () => within(planArea()).getAllByRole('article');
const stat = (label: string) =>
  within(parentOf(within(progress()).getByText(label))).getByRole('definition').textContent;
const actionIn = (card: HTMLElement) =>
  within(card).getByRole('button', { name: /^(Try again: )?mark (in)?complete:/i });

/** Exam on 10 Dec → study days 8–9 Dec; 120 min/day; Mathematics only; switch off. */
async function generate(user: User, examDate = '2026-12-10') {
  fireEvent.change(screen.getByLabelText('Exam date'), { target: { value: examDate } });
  await user.click(screen.getByRole('checkbox', { name: 'Mathematics' }));
  await user.click(screen.getByRole('switch'));
  await user.click(screen.getByRole('button', { name: /generate plan/i }));
  await within(planArea()).findAllByRole('article');
}

async function serverPlan(api: PlannerApi): Promise<StudyPlan> {
  const result = await api.getPlan(asPlanId('plan_0001'));
  if (!result.ok) throw new Error('plan should exist');
  return result.data;
}

async function confirm(card: HTMLElement, status: 'Completed' | 'Not done yet') {
  await within(card).findByText(status);
  await waitFor(() => {
    expect(actionIn(card)).toBeEnabled();
  });
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('session completion: confirmed updates and derived progress', () => {
  it('marks a session complete after API confirmation and derives progress from it', async () => {
    const { user, backend } = renderWithProviders(<PlannerWorkspace />);
    await generate(user);
    const plan = await serverPlan(backend.api);
    const planned = plan.sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const first = plan.sessions[0];
    if (!first) throw new Error('sessions');

    expect(stat('Planned')).toBe(`${String(planned)}min`);
    expect(within(progress()).getByText('No sessions completed yet.')).toBeInTheDocument();

    const card = nth(cards(), 0);
    await user.click(actionIn(card));
    await confirm(card, 'Completed');

    expect(within(card).getByText('Saved')).toBeInTheDocument();
    expect(stat('Planned')).toBe(`${String(planned)}min`);
    expect(stat('Completed')).toBe(`${String(first.durationMinutes)}min`);
    expect(stat('Remaining')).toBe(`${String(planned - first.durationMinutes)}min`);
    expect(stat('Sessions completed')).toBe(`1 of ${String(plan.sessions.length)}`);
    expect(screen.getByText(`${first.title} marked complete.`)).toBeInTheDocument();
    // Server agrees: the session is completed at version 2.
    expect((await serverPlan(backend.api)).sessions[0]).toMatchObject({
      completed: true,
      version: 2,
    });
  });

  it('reverses exactly the previous contribution, using the latest version', async () => {
    const { user, backend } = renderWithProviders(<PlannerWorkspace />);
    await generate(user);
    const spy = vi.spyOn(backend.api, 'setSessionCompletion');
    const before = { completed: stat('Completed'), remaining: stat('Remaining') };
    const card = nth(cards(), 0);

    await user.click(actionIn(card));
    await confirm(card, 'Completed');
    await user.click(actionIn(card));
    await confirm(card, 'Not done yet');

    expect(stat('Completed')).toBe(before.completed);
    expect(stat('Remaining')).toBe(before.remaining);
    expect(stat('Sessions completed')).toMatch(/^0 of/);

    const plan = await serverPlan(backend.api);
    const id = plan.sessions[0]?.id;
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy.mock.calls[0]?.slice(0, 3)).toEqual([id, true, 1]);
    expect(spy.mock.calls[1]?.slice(0, 3)).toEqual([id, false, 2]);
    expect(spy.mock.calls[0]?.[3]).toMatch(/^op_[0-9a-f-]{36}$/);
    expect(spy.mock.calls[1]?.[3]).not.toBe(spy.mock.calls[0]?.[3]);
    expect(plan.sessions[0]).toMatchObject({ completed: false, version: 3 });
  });

  it('two sessions contribute independently and are never double counted', async () => {
    const { user, backend } = renderWithProviders(<PlannerWorkspace />);
    await generate(user);
    const plan = await serverPlan(backend.api);
    const [a, b] = plan.sessions;
    if (!a || !b) throw new Error('sessions');

    const cardA = nth(cards(), 0);
    const cardB = nth(cards(), 1);
    await user.click(actionIn(cardA));
    await confirm(cardA, 'Completed');
    await user.click(actionIn(cardB));
    await confirm(cardB, 'Completed');

    expect(stat('Completed')).toBe(`${String(a.durationMinutes + b.durationMinutes)}min`);
    expect(stat('Sessions completed')).toMatch(/^2 of/);
  });

  it('shows the fully completed state when every session is done', async () => {
    const { user } = renderWithProviders(<PlannerWorkspace />);
    await generate(user, '2026-12-09'); // one study day → 3 sessions
    for (const card of cards()) {
      await user.click(actionIn(card));
      await confirm(card, 'Completed');
    }
    expect(within(progress()).getByText('All sessions done')).toBeInTheDocument();
    expect(stat('Remaining')).toBe('0min');
    expect(stat('Sessions completed')).toBe('3 of 3');
    expect(within(progress()).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });
});

describe('session completion: failures keep the confirmed state', () => {
  it('a failed completion changes neither the session nor the totals, and can be retried', async () => {
    const { user, backend } = renderWithProviders(<PlannerWorkspace />);
    await generate(user);
    const before = [stat('Completed'), stat('Remaining'), stat('Sessions completed')];
    backend.scenarios.set('completionFails');

    const card = nth(cards(), 0);
    await user.click(actionIn(card));
    expect(await within(card).findByRole('alert')).toHaveTextContent(
      /Not saved: the planner is temporarily unavailable/,
    );
    expect(within(card).getByText('Not done yet')).toBeInTheDocument();
    expect(within(card).queryByText('Saving…')).not.toBeInTheDocument();
    expect([stat('Completed'), stat('Remaining'), stat('Sessions completed')]).toEqual(before);
    expect(actionIn(card)).toBeEnabled();

    backend.scenarios.set('normal');
    await user.click(actionIn(card));
    await confirm(card, 'Completed');
    expect(within(card).queryByRole('alert')).not.toBeInTheDocument();
    expect(stat('Sessions completed')).toMatch(/^1 of/);
  });

  it('a failed reversal keeps the session completed and its minutes counted', async () => {
    const { user, backend } = renderWithProviders(<PlannerWorkspace />);
    await generate(user);
    const card = nth(cards(), 0);
    await user.click(actionIn(card));
    await confirm(card, 'Completed');
    const completedMinutes = stat('Completed');

    backend.scenarios.set('completionFails');
    await user.click(actionIn(card));
    expect(await within(card).findByRole('alert')).toHaveTextContent(/Not saved/);
    expect(within(card).getByText('Completed')).toBeInTheDocument();
    expect(stat('Completed')).toBe(completedMinutes);
    expect(stat('Sessions completed')).toMatch(/^1 of/);
  });

  it('a stale version is rejected and the latest confirmed status is reloaded', async () => {
    const { user, backend } = renderWithProviders(<PlannerWorkspace />);
    await generate(user);
    const plan = await serverPlan(backend.api);
    const first = plan.sessions[0];
    if (!first) throw new Error('sessions');
    // Another tab completes the session first (server is now at version 2).
    await backend.api.setSessionCompletion(first.id, true, 1, asOperationId('op_other_tab'));

    const card = nth(cards(), 0);
    expect(within(card).getByText('Not done yet')).toBeInTheDocument(); // this tab is stale
    await user.click(actionIn(card));

    expect(await within(card).findByRole('alert')).toHaveTextContent(/changed elsewhere/);
    await within(card).findByText('Completed');
    expect(stat('Sessions completed')).toMatch(/^1 of/);
  });
});

describe('session completion: pending state and duplicate protection', () => {
  it('ignores repeated clicks on a pending session: one logical operation', async () => {
    const { user, backend } = renderWithProviders(<PlannerWorkspace />, { delayMs: 80 });
    await generate(user);
    const spy = vi.spyOn(backend.api, 'setSessionCompletion');
    const card = nth(cards(), 0);

    act(() => {
      fireEvent.click(actionIn(card));
      fireEvent.click(actionIn(card)); // same tick, before the disabled state renders
    });
    expect(actionIn(card)).toBeDisabled();
    expect(actionIn(card)).toHaveTextContent('Saving…');
    expect(within(card).getByText('Not done yet')).toBeInTheDocument(); // not optimistic
    await user.click(actionIn(card)); // disabled: no effect

    await confirm(card, 'Completed');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(actionIn(card)).not.toHaveTextContent('Saving…');
  });

  it('pending on one session does not block another', async () => {
    const { user, backend } = renderWithProviders(<PlannerWorkspace />, { delayMs: 80 });
    await generate(user);
    const spy = vi.spyOn(backend.api, 'setSessionCompletion');
    const cardA = nth(cards(), 0);
    const cardB = nth(cards(), 1);

    fireEvent.click(actionIn(cardA));
    expect(actionIn(cardA)).toBeDisabled();
    expect(actionIn(cardB)).toBeEnabled();
    fireEvent.click(actionIn(cardB));
    expect(actionIn(cardB)).toBeDisabled();

    await confirm(cardA, 'Completed');
    await confirm(cardB, 'Completed');
    expect(spy).toHaveBeenCalledTimes(2);
    expect(stat('Sessions completed')).toMatch(/^2 of/);
  });

  it('completion controls are disabled while a new plan is being generated', async () => {
    const { user } = renderWithProviders(<PlannerWorkspace />, { delayMs: 80 });
    await generate(user);
    await user.click(screen.getByRole('checkbox', { name: 'History' }));
    fireEvent.click(screen.getByRole('button', { name: /generate plan/i }));
    expect(actionIn(nth(cards(), 0))).toBeDisabled();
    // Let the request settle so it cannot write into the next test's storage.
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /generate plan/i })).toBeEnabled();
    });
  });
});

describe('progress states around loading', () => {
  it('shows "Loading", not zeros, while a saved plan is restored', async () => {
    const storage = createMemoryStorage();
    const first = renderWithProviders(<PlannerWorkspace />, { storage });
    await generate(first.user);
    first.unmount();

    renderWithProviders(<PlannerWorkspace />, { storage, delayMs: 50 });
    expect(within(progress()).getByText('Loading')).toBeInTheDocument();
    expect(within(progress()).queryByText('Planned')).not.toBeInTheDocument();
    await within(planArea()).findAllByRole('article');
    expect(within(progress()).getByText('Not started')).toBeInTheDocument();
  });
});
