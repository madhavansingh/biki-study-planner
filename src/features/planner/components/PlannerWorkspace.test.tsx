import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { DemoDateProvider } from '@/app/providers/DemoDateProvider';
import { toIsoDate } from '@/lib/calendarDate';

import { REPLANNING_DESCRIPTION } from '../constants';
import { PlannerWorkspace } from './PlannerWorkspace';

function renderWorkspace(demoDate = '2026-12-07') {
  const user = userEvent.setup();
  render(
    <DemoDateProvider date={toIsoDate(demoDate)}>
      <PlannerWorkspace planView={{ kind: 'noPlan' }} progressView={{ status: 'noPlan' }} />
    </DemoDateProvider>,
  );
  return { user };
}

const examDate = () => screen.getByLabelText('Exam date');
const minutes = () => screen.getByLabelText('Study time per day');
const generate = () => screen.getByRole('button', { name: /generate plan/i });
const subject = (name: string) => screen.getByRole('checkbox', { name });
const summary = () => screen.getByRole('region', { name: 'Your selections' });

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  fireEvent.change(examDate(), { target: { value: '2026-12-14' } });
  await user.click(subject('Mathematics'));
  await user.click(subject('English'));
}

describe('PlannerWorkspace configuration form', () => {
  it('shows no error messages before the learner interacts', () => {
    renderWorkspace();
    expect(screen.queryByText(/is required/i)).not.toBeInTheDocument();
    expect(generate()).toBeDisabled();
    expect(generate()).toHaveAccessibleDescription(
      'To generate your plan, choose a valid exam date and select at least one subject.',
    );
  });

  it('enables Generate only once every input is valid and summarises the selections', async () => {
    const { user } = renderWorkspace();
    await fillValidForm(user);

    expect(generate()).toBeEnabled();
    expect(within(summary()).getByText('Ready to generate')).toBeInTheDocument();
    expect(within(summary()).getByText('Mon, 14 Dec 2026')).toBeInTheDocument();
    expect(within(summary()).getByText('120 min (2 h)')).toBeInTheDocument();
    expect(within(summary()).getByText('Mathematics, English (2)')).toBeInTheDocument();
    expect(within(summary()).getByText('On: adjust future sessions')).toBeInTheDocument();
  });

  it('rejects an exam date equal to the demo date and keeps the other inputs', async () => {
    const { user } = renderWorkspace();
    await fillValidForm(user);
    fireEvent.change(examDate(), { target: { value: '2026-12-07' } });

    expect(screen.getByText(/can't be today/i)).toBeInTheDocument();
    expect(examDate()).toHaveAttribute('aria-invalid', 'true');
    expect(generate()).toBeDisabled();
    expect(subject('Mathematics')).toBeChecked();
    expect(subject('English')).toBeChecked();
    expect(minutes()).toHaveValue(120);
  });

  it('rejects a past exam date', () => {
    renderWorkspace();
    fireEvent.change(examDate(), { target: { value: '2026-11-30' } });
    expect(screen.getByText(/is before today/i)).toBeInTheDocument();
  });

  it('waits until typing is finished, then explains an invalid duration; correcting it clears the error', async () => {
    const { user } = renderWorkspace();
    await fillValidForm(user);

    await user.clear(minutes());
    await user.type(minutes(), '50');
    expect(screen.queryByText(/doesn't fit/)).not.toBeInTheDocument();

    await user.tab(); // blur commits the field
    expect(screen.getByText(/50 minutes doesn't fit/)).toBeInTheDocument();
    expect(generate()).toBeDisabled();

    await user.clear(minutes());
    await user.type(minutes(), '45');
    expect(screen.queryByText(/doesn't fit/)).not.toBeInTheDocument();
    expect(generate()).toBeEnabled();
    expect(examDate()).toHaveValue('2026-12-14');
    expect(subject('Mathematics')).toBeChecked();
  });

  it.each([
    ['15', /below the 30-minute minimum/],
    ['255', /above the 240-minute/],
  ])('rejects %s minutes', async (value, message) => {
    const { user } = renderWorkspace();
    await user.clear(minutes());
    await user.type(minutes(), value);
    await user.tab();
    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it('requires at least one subject once the last one is removed', async () => {
    const { user } = renderWorkspace();
    await user.click(subject('Science'));
    await user.click(subject('Science'));
    expect(screen.getByText(/choose at least one subject/i)).toBeInTheDocument();
    expect(subject('Science')).not.toBeChecked();
  });

  it('selects subjects with the keyboard', async () => {
    const { user } = renderWorkspace();
    subject('History').focus();
    await user.keyboard(' ');
    expect(subject('History')).toBeChecked();
  });

  it('toggles the replanning switch with the keyboard and updates its explanation', async () => {
    const { user } = renderWorkspace();
    const toggle = screen.getByRole('switch', {
      name: 'Adjust future sessions when I fall behind',
    });
    expect(toggle).toHaveAccessibleDescription(REPLANNING_DESCRIPTION.on);

    toggle.focus();
    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(toggle).toHaveAccessibleDescription(REPLANNING_DESCRIPTION.off);

    await user.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  it('after a valid submit shows a development-stage notice, not a fabricated plan', async () => {
    const { user } = renderWorkspace();
    await fillValidForm(user);
    await user.click(generate());

    expect(screen.getByText(/settings validated/i)).toBeInTheDocument();
    expect(screen.getByText('No study plan yet')).toBeInTheDocument();

    await user.click(subject('History'));
    expect(screen.queryByText(/settings validated/i)).not.toBeInTheDocument();
  });

  it('follows an injected demo date', () => {
    renderWorkspace('2027-01-10');
    expect(screen.getByText('Must be after today, Sun, 10 Jan 2027.')).toBeInTheDocument();
    fireEvent.change(examDate(), { target: { value: '2026-12-14' } });
    expect(screen.getByText(/is before today \(Sun, 10 Jan 2027\)/)).toBeInTheDocument();
  });
});
