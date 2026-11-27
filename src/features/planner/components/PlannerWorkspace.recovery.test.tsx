import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import type userEvent from '@testing-library/user-event';

import { nth } from '@/test/fixtures/plans';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { ScenarioId } from '@/services/mock/types';

import { Skeleton } from '@/components/ui/Skeleton';
import { Spinner } from '@/components/ui/Spinner';
import { render } from '@testing-library/react';

import { PlannerWorkspace } from './PlannerWorkspace';

type User = ReturnType<typeof userEvent.setup>;
type Setup = Parameters<typeof renderWithProviders>[1];

const planArea = () => screen.getByRole('region', { name: 'Your study week' });
const progress = () => screen.getByRole('region', { name: 'Progress' });
const alert = () => within(planArea()).getByRole('alert');
const generateButton = () => screen.getByRole('button', { name: /generate plan/i });
const retryButton = () => within(planArea()).getByRole('button', { name: /^retry/i });
const cards = () => within(planArea()).getAllByRole('article');

function formOf(element: HTMLElement): HTMLFormElement {
  const form = element.closest('form');
  if (!form) throw new Error('Expected the button to be inside a form');
  return form;
}

async function fill(user: User) {
  fireEvent.change(screen.getByLabelText('Exam date'), { target: { value: '2026-12-10' } });
  await user.click(screen.getByRole('checkbox', { name: 'Mathematics' }));
}

function setup(scenario: ScenarioId, options: Setup = {}) {
  const rendered = renderWithProviders(<PlannerWorkspace />, { scenario, ...options });
  const spy = vi.spyOn(rendered.backend.api, 'generatePlan');
  return { ...rendered, spy };
}

async function failOnce(user: User) {
  await fill(user);
  await user.click(generateButton());
  return within(planArea()).findByRole('alert');
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('generation recovery: bounded retry', () => {
  it('timeout: explains, keeps the plan safe and offers retry', async () => {
    const { user } = setup('timeout', { timeoutMs: 40 });
    const panel = await failOnce(user);
    expect(panel).toHaveTextContent('The planner took too long to respond');
    expect(panel).toHaveTextContent('Your settings are kept. No plan was created.');
    expect(retryButton()).toBeEnabled();
    expect(panel).toHaveTextContent('3 of 3 retries left');
  });

  it('offline: retry waits for the connection, then becomes available', async () => {
    const { user } = setup('offline');
    await failOnce(user);
    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(
      within(planArea()).getByRole('button', { name: /waiting for connection/i }),
    ).toBeDisabled();

    onLine.mockReturnValue(true);
    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(retryButton()).toBeEnabled();
  });

  it('503: retry re-sends the original payload with the same operation id', async () => {
    const { user, spy } = setup('unavailable503');
    await failOnce(user);
    // The learner edits the form after the failure; Retry still sends the original request.
    await user.click(screen.getByRole('checkbox', { name: 'History' }));
    await user.click(retryButton());
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
    });
    const [first, second] = spy.mock.calls;
    expect(second?.[0]).toEqual(first?.[0]);
    expect(second?.[0].subjects).toEqual(['Mathematics']);
    expect(second?.[1]).toBe(first?.[1]);
  });

  it('stops after three retries and blocks further sends of the same settings', async () => {
    const { user, spy } = setup('unavailable503');
    await failOnce(user);
    for (let left = 3; left >= 1; left -= 1) {
      expect(alert()).toHaveTextContent(`${String(left)} of 3`);
      await user.click(retryButton());
      await waitFor(() => {
        expect(spy).toHaveBeenCalledTimes(5 - left);
      });
      await within(planArea()).findByRole('alert');
    }
    expect(spy).toHaveBeenCalledTimes(4); // first send + 3 retries
    expect(alert()).toHaveTextContent('We stopped after 3 retries');
    expect(within(planArea()).queryByRole('button', { name: /^retry/i })).not.toBeInTheDocument();

    expect(generateButton()).toBeDisabled();
    expect(generateButton()).toHaveAccessibleDescription(/stopped retrying/);
    fireEvent.submit(formOf(generateButton()));
    expect(spy).toHaveBeenCalledTimes(4);

    // Changing a setting is a new logical operation, so it may be sent.
    await user.click(screen.getByRole('checkbox', { name: 'Science' }));
    expect(generateButton()).toBeEnabled();
  });

  it('a duplicate retry click sends one request', async () => {
    const { user, spy } = setup('unavailable503', { delayMs: 60 });
    await failOnce(user);
    const button = retryButton();
    act(() => {
      fireEvent.click(button);
      fireEvent.click(button);
    });
    await within(planArea()).findByRole('alert');
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('a successful retry confirms one plan and keeps the previous plan safe until then', async () => {
    const { user, backend, spy } = setup('normal');
    await fill(user);
    await user.click(generateButton());
    const before = cards().map((c) => c.getAttribute('aria-label'));

    backend.scenarios.set('unavailableOnce');
    await user.click(screen.getByRole('checkbox', { name: 'English' }));
    await user.click(generateButton());
    expect(await within(planArea()).findByRole('alert')).toHaveTextContent(
      'Your previous plan and your settings are unchanged.',
    );
    expect(cards().map((c) => c.getAttribute('aria-label'))).toEqual(before);

    await user.click(retryButton());
    await waitFor(() => {
      expect(within(planArea()).queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(within(planArea()).getAllByText('English').length).toBeGreaterThan(0);
    expect(spy.mock.calls[2]?.[1]).toBe(spy.mock.calls[1]?.[1]); // retry reused the id
    expect(backend.snapshot().planCount).toBe(2); // first plan + exactly one new plan
  });

  it('malformed and infeasible responses are not offered an immediate retry', async () => {
    const { user } = setup('malformed200');
    const panel = await failOnce(user);
    expect(panel).toHaveTextContent('Retrying straight away won’t help');
    expect(within(planArea()).queryByRole('button', { name: /^retry/i })).not.toBeInTheDocument();
  });

  it('a conflict offers to send the request as a new operation', async () => {
    const { user, spy } = setup('operationConflict');
    await fill(user);
    await user.click(generateButton());
    await within(planArea()).findAllByRole('article');
    await user.click(screen.getByRole('checkbox', { name: 'History' }));
    await user.click(generateButton());
    expect(await within(planArea()).findByRole('alert')).toHaveTextContent('clashed');
    const fresh = within(planArea()).getByRole('button', { name: 'Send as a new request' });
    expect(fresh).toBeInTheDocument();
    await user.click(fresh);
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(3);
    });
    expect(spy.mock.calls[2]?.[1]).not.toBe(spy.mock.calls[1]?.[1]);
  });

  it('the Retry button works from the keyboard', async () => {
    const { user, spy } = setup('unavailable503');
    await failOnce(user);
    retryButton().focus();
    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
    });
  });
});

describe('generation recovery: HTTP 429 Retry-After', () => {
  it('shows an accessible countdown, blocks requests until it ends, then allows a retry', async () => {
    const { user, spy } = setup('rateLimited429', { retryAfterSeconds: 1 });
    const panel = await failOnce(user);
    expect(panel).toHaveTextContent('asked us to wait 1 seconds');

    const waiting = within(planArea()).getByRole('button', { name: /retry in/i });
    expect(waiting).toBeDisabled();
    expect(within(waiting).getByRole('timer')).toHaveTextContent(/1 s/);
    expect(generateButton()).toBeDisabled();
    expect(generateButton()).toHaveAccessibleDescription(/generate again in/);

    // Nothing is sent during the wait, even by submitting the form directly.
    fireEvent.submit(formOf(generateButton()));
    expect(spy).toHaveBeenCalledTimes(1);

    await waitFor(
      () => {
        expect(retryButton()).toBeEnabled();
      },
      { timeout: 2500 },
    );
    expect(generateButton()).toBeEnabled();
    expect(within(planArea()).getByText('Retry is available.')).toBeInTheDocument();
    await user.click(retryButton());
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
    });
    expect(spy.mock.calls[1]?.[1]).toBe(spy.mock.calls[0]?.[1]);
  });
});

describe('completion recovery', () => {
  async function generated(user: User) {
    await fill(user);
    await user.click(screen.getByRole('switch'));
    await user.click(generateButton());
    await within(planArea()).findAllByRole('article');
  }
  const action = (card: HTMLElement) =>
    within(card).getByRole('button', { name: /^(Try again: )?mark (in)?complete:/i });

  it('retrying a failed save reuses the operation id and counts the session once', async () => {
    const { user, backend } = setup('normal');
    await generated(user);
    const spy = vi.spyOn(backend.api, 'setSessionCompletion');
    backend.scenarios.set('completionFails');
    const card = nth(cards(), 0);
    await user.click(action(card));
    expect(await within(card).findByRole('alert')).toHaveTextContent('You can try again.');
    expect(action(card)).toHaveAccessibleName(/^Try again: mark complete:/);

    backend.scenarios.set('normal');
    await user.click(action(card));
    await within(card).findByText('Completed');
    expect(spy.mock.calls[1]?.slice(0, 4)).toEqual(spy.mock.calls[0]?.slice(0, 4));
    expect(within(progress()).getByText(/^1 of/)).toBeInTheDocument();
  });

  it('a retry goes only to the session that failed', async () => {
    const { user, backend } = setup('normal');
    await generated(user);
    backend.scenarios.set('completionFails');
    const a = nth(cards(), 0);
    const b = nth(cards(), 1);
    await user.click(action(a));
    await within(a).findByRole('alert');
    await user.click(action(b));
    await within(b).findByRole('alert');

    backend.scenarios.set('normal');
    await user.click(action(b));
    await within(b).findByText('Completed');
    expect(within(a).getByText('Not done yet')).toBeInTheDocument();
    expect(within(a).getByRole('alert')).toBeInTheDocument();
  });

  it('stops retrying a save after three retries', async () => {
    const { user, backend } = setup('normal');
    await generated(user);
    backend.scenarios.set('completionFails');
    const card = nth(cards(), 0);
    for (let i = 0; i < 4; i += 1) {
      await user.click(action(card));
      await within(card).findByRole('alert');
      await waitFor(() => {
        expect(action(card)).not.toHaveTextContent(/Saving|Retrying/);
      });
    }
    expect(within(card).getByRole('alert')).toHaveTextContent('We stopped after 3 retries');
    expect(action(card)).toBeDisabled();
    expect(within(card).getByText('Not done yet')).toBeInTheDocument();
  });
});

describe('motion', () => {
  it('looping animations switch off under prefers-reduced-motion', () => {
    const { container } = render(
      <>
        <Spinner />
        <Skeleton />
      </>,
    );
    const animated = container.querySelectorAll('[class*="animate-"]');
    expect(animated).toHaveLength(2);
    animated.forEach((element) => {
      expect(element.getAttribute('class')).toContain('motion-reduce:animate-none');
    });
  });
});
