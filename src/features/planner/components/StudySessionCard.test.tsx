import { fireEvent, render, screen } from '@testing-library/react';

import type { IsoDateTime } from '@/types/common';

import type { SessionId, StudySession } from '../types/planner';
import { StudySessionCard } from './StudySessionCard';

const session: StudySession = {
  id: 's1' as SessionId,
  subject: 'Science',
  startsAt: '2026-12-08T11:30:00.000Z' as IsoDateTime,
  durationMinutes: 45,
  completed: false,
};

describe('StudySessionCard', () => {
  it('shows subject, IST time range and duration', () => {
    render(<StudySessionCard session={session} dayLabel="Tue 8 Dec" syncStatus="synced" />);
    expect(screen.getByText('Science')).toBeInTheDocument();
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
    expect(screen.getByRole('checkbox', { name: /science, tue 8 dec, 5:00 pm/i })).toBeChecked();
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

  it('labels saving and unsynced states', () => {
    const { rerender } = render(
      <StudySessionCard session={session} dayLabel="Tue 8 Dec" syncStatus="saving" />,
    );
    expect(screen.getByText('Saving…')).toBeInTheDocument();
    rerender(<StudySessionCard session={session} dayLabel="Tue 8 Dec" syncStatus="unsynced" />);
    expect(screen.getByText('Not saved')).toBeInTheDocument();
  });
});
