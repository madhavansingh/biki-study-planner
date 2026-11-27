import { fireEvent, screen, within } from '@testing-library/react';
import axe from 'axe-core';

import { nth } from '@/test/fixtures/plans';
import { renderWithProviders } from '@/test/renderWithProviders';

import { PlannerWorkspace } from './PlannerWorkspace';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      // jsdom does not compute stylesheet contrast; contrast is verified in DESIGN_SYSTEM.md & browser.
      'color-contrast': { enabled: false },
    },
  });
  expect(results.violations).toEqual([]);
}

describe('PlannerWorkspace accessibility (Prompt 8)', () => {
  it('passes axe-core on first visit, configured state, generated plan, completed session, and error state', async () => {
    const { container, user, backend } = renderWithProviders(<PlannerWorkspace />);

    // 1. First visit
    await expectNoAxeViolations(container);

    // 2. Valid configured state
    fireEvent.change(screen.getByLabelText('Exam date'), { target: { value: '2026-12-10' } });
    await user.click(screen.getByRole('checkbox', { name: 'Mathematics' }));
    await expectNoAxeViolations(container);

    // 3. Generated plan
    await user.click(screen.getByRole('button', { name: /generate plan/i }));
    const planRegion = screen.getByRole('region', { name: 'Your study week' });
    const cards = await within(planRegion).findAllByRole('article');
    expect(cards.length).toBeGreaterThan(0);
    await expectNoAxeViolations(container);

    // 4. Completed session
    await user.click(within(nth(cards, 0)).getByRole('button', { name: /mark complete:/i }));
    await within(nth(cards, 0)).findByText('Completed');
    await expectNoAxeViolations(container);

    // 5. Error / retry state
    backend.scenarios.set('unavailable503');
    await user.click(screen.getByRole('checkbox', { name: 'Science' }));
    await user.click(screen.getByRole('button', { name: /generate plan/i }));
    await within(planRegion).findByRole('alert');
    await expectNoAxeViolations(container);
  });

  it('moves focus from empty-state CTA to Exam date and focuses first invalid field on submit', async () => {
    const { user } = renderWithProviders(<PlannerWorkspace />);

    await user.click(screen.getByRole('button', { name: /start with your exam date/i }));
    expect(screen.getByLabelText('Exam date')).toHaveFocus();

    // Submit invalid form directly (e.g. pressing Enter in an input) -> focuses Exam date
    const form = screen.getByLabelText('Exam date').closest('form');
    if (!form) throw new Error('expected form');
    fireEvent.submit(form);
    expect(screen.getByLabelText('Exam date')).toHaveFocus();
  });

  it('supports keyboard operation for switch, subjects, and session completion', async () => {
    const { user } = renderWithProviders(<PlannerWorkspace />);

    const switchEl = screen.getByRole('switch');
    expect(switchEl).toHaveAttribute('aria-checked', 'true');
    switchEl.focus();
    await user.keyboard(' ');
    expect(switchEl).toHaveAttribute('aria-checked', 'false');

    const math = screen.getByRole('checkbox', { name: 'Mathematics' });
    math.focus();
    await user.keyboard(' ');
    expect(math).toBeChecked();

    fireEvent.change(screen.getByLabelText('Exam date'), { target: { value: '2026-12-10' } });
    await user.click(screen.getByRole('button', { name: /generate plan/i }));
    const planRegion = screen.getByRole('region', { name: 'Your study week' });
    const cards = await within(planRegion).findAllByRole('article');

    const completeBtn = within(nth(cards, 0)).getByRole('button', { name: /mark complete:/i });
    completeBtn.focus();
    await user.keyboard('{Enter}');
    expect(await within(nth(cards, 0)).findByText('Completed')).toBeInTheDocument();
  });

  it('does not nest polite live regions inside role="alert" in PlanRecoveryPanel', async () => {
    const { user } = renderWithProviders(<PlannerWorkspace />, {
      scenario: 'rateLimited429',
      retryAfterSeconds: 5,
    });

    fireEvent.change(screen.getByLabelText('Exam date'), { target: { value: '2026-12-10' } });
    await user.click(screen.getByRole('checkbox', { name: 'Mathematics' }));
    await user.click(screen.getByRole('button', { name: /generate plan/i }));

    const planRegion = screen.getByRole('region', { name: 'Your study week' });
    const alert = await within(planRegion).findByRole('alert');
    expect(alert.querySelector('[aria-live="polite"]')).toBeNull();
  });
});
