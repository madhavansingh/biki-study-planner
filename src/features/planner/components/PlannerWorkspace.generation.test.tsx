import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import type userEvent from '@testing-library/user-event';

import { renderWithProviders } from '@/test/renderWithProviders';
import { createMemoryStorage } from '@/services/mock/store';
import type { ScenarioId } from '@/services/mock/types';

import { CONFIRMED_PLAN_STORAGE_KEY } from '../services/confirmedPlanStorage';
import { PlannerWorkspace } from './PlannerWorkspace';

type User = ReturnType<typeof userEvent.setup>;

const generate = () => screen.getByRole('button', { name: /generate plan/i });
const planArea = () => screen.getByRole('region', { name: 'Your study week' });
const progress = () => screen.getByRole('region', { name: 'Progress' });

async function fillForm(user: User, options: { examDate?: string; switchOff?: boolean } = {}) {
  fireEvent.change(screen.getByLabelText('Exam date'), {
    target: { value: options.examDate ?? '2026-12-11' },
  });
  await user.click(screen.getByRole('checkbox', { name: 'Mathematics' }));
  await user.click(screen.getByRole('checkbox', { name: 'History' }));
  if (options.switchOff) await user.click(screen.getByRole('switch'));
}

async function waitForPlan() {
  return within(planArea()).findAllByRole('article');
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('generating a plan through the API', () => {
  it('shows a loading state, then renders the validated plan from the API', async () => {
    const { user } = renderWithProviders(<PlannerWorkspace />, { delayMs: 50 });
    await fillForm(user);
    await user.click(generate());

    expect(await within(planArea()).findByText('Generating your plan…')).toBeInTheDocument();
    expect(generate()).toBeDisabled();

    const cards = await waitForPlan();
    // 3 study days (8–10 Dec) × 3 sessions of 45/45/30 min (120 min/day default)
    expect(cards).toHaveLength(9);
    const area = planArea();
    expect(within(area).queryByText(/Science|English/)).not.toBeInTheDocument();
    expect(within(area).getByRole('heading', { name: 'Tue 8 Dec' })).toBeInTheDocument();
    expect(within(area).getAllByText('5:00 pm – 5:45 pm').length).toBeGreaterThan(0);
    expect(within(progress()).getByText('Not started')).toBeInTheDocument();
    // The form keeps its values after generation.
    expect(screen.getByLabelText('Exam date')).toHaveValue('2026-12-11');
    expect(screen.getByRole('checkbox', { name: 'History' })).toBeChecked();
  });

  it('switch on vs off produces observably different plans', async () => {
    const on = renderWithProviders(<PlannerWorkspace />);
    await fillForm(on.user);
    await on.user.click(generate());
    await waitForPlan();
    expect(within(planArea()).getByText('Adjustable schedule')).toBeInTheDocument();
    const catchUps = within(planArea()).getAllByText('Catch-up slot').length;
    expect(catchUps).toBeGreaterThan(0);
    on.unmount();

    window.localStorage.clear();
    const off = renderWithProviders(<PlannerWorkspace />);
    await fillForm(off.user, { switchOff: true });
    await off.user.click(generate());
    await waitForPlan();
    expect(within(planArea()).getByText('Fixed schedule')).toBeInTheDocument();
    expect(within(planArea()).queryByText('Catch-up slot')).not.toBeInTheDocument();
  });

  it('distinguishes a successful empty result from a failure', async () => {
    const { user } = renderWithProviders(<PlannerWorkspace />, { scenario: 'emptyPlan' });
    await fillForm(user);
    await user.click(generate());

    expect(
      await within(planArea()).findByText('No sessions could be scheduled'),
    ).toBeInTheDocument();
    expect(within(planArea()).queryByRole('alert')).not.toBeInTheDocument();
    expect(within(planArea()).queryAllByRole('article')).toHaveLength(0);
    expect(within(progress()).getByText('0 sessions')).toBeInTheDocument();
  });

  it.each<[ScenarioId, RegExp]>([
    ['malformed200', /invalid plan and did not use it/],
    ['overCapacity', /broke the planning rules/],
    ['unavailable503', /temporarily unavailable/],
    ['offline', /appear to be offline/],
    ['rateLimited429', /Too many requests/],
  ])(
    'keeps the previous confirmed plan when the next request fails (%s)',
    async (scenario, message) => {
      const { user, backend } = renderWithProviders(<PlannerWorkspace />);
      await fillForm(user);
      await user.click(generate());
      const labels = (cards: HTMLElement[]) => cards.map((card) => card.getAttribute('aria-label'));
      const before = labels(await waitForPlan());

      backend.scenarios.set(scenario);
      await user.click(screen.getByRole('checkbox', { name: 'Science' }));
      await user.click(generate());

      const alert = await within(planArea()).findByRole('alert');
      expect(alert).toHaveTextContent(message);
      expect(within(planArea()).getByText('Previous confirmed plan')).toBeInTheDocument();
      expect(labels(within(planArea()).getAllByRole('article'))).toEqual(before);
      expect(within(planArea()).queryByText(/Science/)).not.toBeInTheDocument();
    },
  );

  it('restores the confirmed plan after a reload by fetching it again', async () => {
    const storage = createMemoryStorage();
    const first = renderWithProviders(<PlannerWorkspace />, { storage });
    await fillForm(first.user);
    await first.user.click(generate());
    const cards = await waitForPlan();
    expect(window.localStorage.getItem(CONFIRMED_PLAN_STORAGE_KEY)).toBe('plan_0001');
    first.unmount();

    renderWithProviders(<PlannerWorkspace />, { storage });
    await waitFor(async () => {
      expect(await waitForPlan()).toHaveLength(cards.length);
    });
  });

  it('reports a saved plan that no longer exists instead of showing stale data', async () => {
    window.localStorage.setItem(CONFIRMED_PLAN_STORAGE_KEY, 'plan_0042');
    renderWithProviders(<PlannerWorkspace />);
    expect(
      await within(planArea()).findByText('We could not load your saved plan'),
    ).toBeInTheDocument();
    expect(within(progress()).getByText('Unavailable')).toBeInTheDocument();
  });

  it('re-sending the same input after a failure reuses the operation id (no duplicate plan)', async () => {
    const { user, backend } = renderWithProviders(<PlannerWorkspace />, {
      scenario: 'duplicateReplay',
    });
    await fillForm(user);
    await user.click(generate());
    await waitForPlan();
    expect(backend.snapshot()).toMatchObject({ planCount: 1, replayCount: 1 });
  });
});
