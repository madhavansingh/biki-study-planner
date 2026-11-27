import { render, screen } from '@testing-library/react';

import { ProgressSummary } from './ProgressSummary';

const ready = {
  status: 'ready',
  plannedMinutes: 120,
  completedMinutes: 0,
  remainingMinutes: 120,
  completedSessions: 0,
  totalSessions: 3,
  isPreview: false,
} as const;

describe('ProgressSummary', () => {
  it('shows no numbers when there is no plan', () => {
    render(<ProgressSummary view={{ status: 'noPlan' }} />);
    expect(screen.getByText('No plan yet')).toBeInTheDocument();
    expect(screen.queryByText('Planned')).not.toBeInTheDocument();
  });

  it('distinguishes unavailable progress from zero', () => {
    render(<ProgressSummary view={{ status: 'unavailable' }} />);
    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.queryByText('0 of 0')).not.toBeInTheDocument();
  });

  it('shows explicit zeros for a plan with no sessions', () => {
    render(<ProgressSummary view={{ status: 'empty' }} />);
    expect(screen.getByText('0 of 0')).toBeInTheDocument();
  });

  it('shows "Not started" for a plan with zero completed sessions', () => {
    render(<ProgressSummary view={ready} />);
    expect(screen.getByText('Not started')).toBeInTheDocument();
    expect(screen.getByText('0 of 3')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('shows completion when every session is done', () => {
    render(
      <ProgressSummary
        view={{ ...ready, completedMinutes: 120, remainingMinutes: 0, completedSessions: 3 }}
      />,
    );
    expect(screen.getByText('All sessions done')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });

  it('labels illustrative numbers as preview data', () => {
    render(<ProgressSummary view={{ ...ready, isPreview: true }} />);
    expect(screen.getByText('Preview data')).toBeInTheDocument();
  });
});
