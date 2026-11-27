import { render, screen, within } from '@testing-library/react';

import { parentOf } from '@/test/fixtures/plans';

import { ProgressSummary } from './ProgressSummary';

const ready = {
  status: 'ready',
  plannedMinutes: 120,
  completedMinutes: 0,
  remainingMinutes: 120,
  completedSessions: 0,
  totalSessions: 3,
  percentComplete: 0,
} as const;

const stat = (label: string) => within(parentOf(screen.getByText(label))).getByRole('definition');

describe('ProgressSummary', () => {
  it('A. no plan: explains the next action and shows no figures', () => {
    render(<ProgressSummary view={{ status: 'noPlan' }} />);
    expect(screen.getByText('No plan yet')).toBeInTheDocument();
    expect(screen.getByText(/Generate a study plan/)).toBeInTheDocument();
    expect(screen.queryByText('Planned')).not.toBeInTheDocument();
  });

  it('B. loading and unavailable show no zeros', () => {
    const { rerender } = render(<ProgressSummary view={{ status: 'loading' }} />);
    expect(screen.getByText('Loading')).toBeInTheDocument();
    expect(screen.queryByText('Planned')).not.toBeInTheDocument();
    rerender(<ProgressSummary view={{ status: 'unavailable' }} />);
    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.queryByText('Planned')).not.toBeInTheDocument();
  });

  it('C. empty generated plan is explained, not shown as incomplete sessions', () => {
    render(<ProgressSummary view={{ status: 'empty' }} />);
    expect(screen.getByText('0 sessions')).toBeInTheDocument();
    expect(screen.getByText(/generated but contains no study sessions/)).toBeInTheDocument();
    expect(screen.queryByText('No sessions completed yet.')).not.toBeInTheDocument();
  });

  it('D. zero completed: planned shown, completed 0, remaining = planned', () => {
    render(<ProgressSummary view={ready} />);
    expect(screen.getByText('Not started')).toBeInTheDocument();
    expect(screen.getByText('No sessions completed yet.')).toBeInTheDocument();
    expect(stat('Planned')).toHaveTextContent('120min');
    expect(stat('Completed')).toHaveTextContent('0min');
    expect(stat('Remaining')).toHaveTextContent('120min');
    expect(stat('Sessions completed')).toHaveTextContent('0 of 3');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('E. partial progress shows the derived figures', () => {
    render(
      <ProgressSummary
        view={{
          ...ready,
          completedMinutes: 45,
          remainingMinutes: 75,
          completedSessions: 1,
          percentComplete: 38,
        }}
      />,
    );
    expect(screen.getByText('In progress')).toBeInTheDocument();
    expect(stat('Sessions completed')).toHaveTextContent('1 of 3');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '38');
  });

  it('F. fully complete shows a clear completion state', () => {
    render(
      <ProgressSummary
        view={{
          ...ready,
          completedMinutes: 120,
          remainingMinutes: 0,
          completedSessions: 3,
          percentComplete: 100,
        }}
      />,
    );
    expect(screen.getByText('All sessions done')).toBeInTheDocument();
    expect(screen.getByText('Every planned session is complete.')).toBeInTheDocument();
    expect(stat('Remaining')).toHaveTextContent('0min');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });
});
