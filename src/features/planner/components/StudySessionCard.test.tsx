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

const NAME = /key concepts recap, science, tue 8 dec, 5:00 pm/i;

describe('StudySessionCard', () => {
  it('shows title, subject, objective, IST time range and duration', () => {
    render(<StudySessionCard session={session} dayLabel="Tue 8 Dec" syncStatus="synced" />);
    expect(screen.getByText('Key concepts recap')).toBeInTheDocument();
    expect(screen.getByText('Science')).toBeInTheDocument();
    expect(screen.getByText(/Summarise the main ideas/)).toBeInTheDocument();
    expect(screen.getByText('5:00 pm – 5:45 pm')).toBeInTheDocument();
    expect(screen.getByText('45 min')).toBeInTheDocument();
  });

  it('shows confirmed status in text and offers the opposite action', () => {
    const onCompletedChange = vi.fn();
    const { rerender } = render(
      <StudySessionCard
        session={session}
        dayLabel="Tue 8 Dec"
        syncStatus="synced"
        onCompletedChange={onCompletedChange}
      />,
    );
    expect(screen.getByText('Not done yet')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(`^Mark complete: ${NAME.source}`, 'i') }),
    );
    expect(onCompletedChange).toHaveBeenLastCalledWith(true);

    rerender(
      <StudySessionCard
        session={{ ...session, completed: true, version: 2 }}
        dayLabel="Tue 8 Dec"
        syncStatus="synced"
        onCompletedChange={onCompletedChange}
      />,
    );
    expect(screen.getByText('Completed')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Mark incomplete:/ }));
    expect(onCompletedChange).toHaveBeenLastCalledWith(false);
  });

  it('while saving: disabled, busy, and the confirmed status is unchanged', () => {
    render(
      <StudySessionCard
        session={session}
        dayLabel="Tue 8 Dec"
        syncStatus="saving"
        request={{ status: 'saving', requested: true, attempt: 1 }}
        onCompletedChange={vi.fn()}
      />,
    );
    const button = screen.getByRole('button', { name: /^Mark complete:/ });
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent('Saving…');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Not done yet')).toBeInTheDocument();
  });

  it('after a failure: shows why, keeps confirmed status, allows another attempt', () => {
    render(
      <StudySessionCard
        session={session}
        dayLabel="Tue 8 Dec"
        syncStatus="synced"
        request={{
          status: 'failed',
          requested: true,
          message: 'Not saved: unavailable.',
          availability: { status: 'available', retriesLeft: 3 },
        }}
        onCompletedChange={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Not saved: unavailable.');
    expect(screen.getByText('Not done yet')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Try again: mark complete:/ })).toBeEnabled();
  });

  it('is disabled when no handler is connected', () => {
    render(<StudySessionCard session={session} dayLabel="Tue 8 Dec" syncStatus="synced" />);
    expect(screen.getByRole('button', { name: /^Mark complete:/ })).toBeDisabled();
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
});
