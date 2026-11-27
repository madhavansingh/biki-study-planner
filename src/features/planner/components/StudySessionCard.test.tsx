import { fireEvent, render, screen } from '@testing-library/react';

import { session as makeSession } from '@/test/fixtures/plans';
import { toIsoDateTime } from '@/lib/brands';

import { StudySessionCard } from './StudySessionCard';

const session = makeSession({
  id: 's1',
  subject: 'Science',
  title: 'Key concepts recap',
  objective: 'Summarise the main ideas of one topic in your own words.',
  startsAt: toIsoDateTime('2026-12-08T11:30:00.000Z'),
  endsAt: toIsoDateTime('2026-12-08T12:15:00.000Z'),
});

describe('StudySessionCard', () => {
  it('shows title, subject, objective, IST time range and duration', () => {
    render(<StudySessionCard session={session} dayLabel="Tue 8 Dec" syncStatus="synced" />);
    expect(screen.getByText('Key concepts recap')).toBeInTheDocument();
    expect(screen.getByText('Science')).toBeInTheDocument();
    expect(screen.getByText(/Summarise the main ideas/)).toBeInTheDocument();
    expect(screen.getByText('5:00 pm – 5:45 pm')).toBeInTheDocument();
    expect(screen.getByText('45 min')).toBeInTheDocument();
  });

  it('communicates completion with text, not colour alone', () => {
    const { rerender } = render(
      <StudySessionCard session={session} dayLabel="Tue 8 Dec" syncStatus="synced" />,
    );
    expect(screen.getByText('Mark complete')).toBeInTheDocument();
    rerender(
      <StudySessionCard
        session={{ ...session, completed: true }}
        dayLabel="Tue 8 Dec"
        syncStatus="synced"
      />,
    );
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(
      screen.getByRole('checkbox', { name: /key concepts recap, science, tue 8 dec, 5:00 pm/i }),
    ).toBeChecked();
  });

  it('disables the control when no handler is connected', () => {
    render(<StudySessionCard session={session} dayLabel="Tue 8 Dec" syncStatus="synced" />);
    expect(screen.getByRole('checkbox')).toBeDisabled();
  });

  it('reports the requested completion state when a handler is connected', () => {
    const onCompletedChange = vi.fn();
    render(
      <StudySessionCard
        session={session}
        dayLabel="Tue 8 Dec"
        syncStatus="synced"
        onCompletedChange={onCompletedChange}
      />,
    );
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onCompletedChange).toHaveBeenCalledWith(true);
  });

  it('marks catch-up sessions with text', () => {
    render(
      <StudySessionCard
        session={{ ...session, kind: 'catchUp' }}
        dayLabel="Tue 8 Dec"
        syncStatus="synced"
      />,
    );
    expect(screen.getByText('Catch-up slot')).toBeInTheDocument();
  });

  it('labels saving and unsynced states', () => {
    const { rerender } = render(
      <StudySessionCard session={session} dayLabel="Tue 8 Dec" syncStatus="saving" />,
    );
    expect(screen.getByText('Saving…')).toBeInTheDocument();
    rerender(<StudySessionCard session={session} dayLabel="Tue 8 Dec" syncStatus="unsynced" />);
    expect(screen.getByText('Not saved')).toBeInTheDocument();
  });
});
