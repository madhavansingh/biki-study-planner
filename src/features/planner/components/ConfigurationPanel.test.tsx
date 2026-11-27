import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';

import { ConfigurationPanel } from './ConfigurationPanel';

type Props = ComponentProps<typeof ConfigurationPanel>;

function renderPanel(overrides: Partial<Props> = {}) {
  const props: Props = {
    draft: { examDate: '', dailyMinutes: '120', subjects: ['Science'], adjustWhenBehind: true },
    examDateHint: 'Must be after Mon 7 Dec 2026.',
    onExamDateChange: vi.fn(),
    onDailyMinutesChange: vi.fn(),
    onSubjectToggle: vi.fn(),
    onReplanningChange: vi.fn(),
    generateDisabledReason: 'Plan generation is connected in the next build stage.',
    ...overrides,
  };
  render(<ConfigurationPanel {...props} />);
  return props;
}

describe('ConfigurationPanel', () => {
  it('renders every required control with an accessible name', () => {
    renderPanel();
    expect(screen.getByLabelText('Exam date')).toHaveAttribute('type', 'date');
    expect(screen.getByLabelText('Study time per day')).toHaveValue(120);
    expect(screen.getByRole('group', { name: 'Subjects' })).toBeInTheDocument();
    for (const subject of ['Mathematics', 'Science', 'English', 'History']) {
      expect(screen.getByRole('checkbox', { name: subject })).toBeInTheDocument();
    }
    expect(
      screen.getByRole('switch', { name: 'Adjust future sessions when I fall behind' }),
    ).toHaveAttribute('aria-checked', 'true');
  });

  it('keeps Generate disabled and explains why', () => {
    renderPanel();
    const generate = screen.getByRole('button', { name: /generate plan/i });
    expect(generate).toBeDisabled();
    expect(generate).toHaveAccessibleDescription(
      'Plan generation is connected in the next build stage.',
    );
  });

  it('steps daily minutes by 15', () => {
    const props = renderPanel();
    fireEvent.click(screen.getByRole('button', { name: 'Increase by 15 minutes' }));
    expect(props.onDailyMinutesChange).toHaveBeenCalledWith('135');
    fireEvent.click(screen.getByRole('button', { name: 'Decrease by 15 minutes' }));
    expect(props.onDailyMinutesChange).toHaveBeenCalledWith('105');
  });

  it('reports subject and switch changes', () => {
    const props = renderPanel();
    fireEvent.click(screen.getByRole('checkbox', { name: 'History' }));
    expect(props.onSubjectToggle).toHaveBeenCalledWith('History');
    fireEvent.click(screen.getByRole('switch'));
    expect(props.onReplanningChange).toHaveBeenCalledWith(false);
  });

  it('links field errors to their controls', () => {
    renderPanel({ errors: { dailyMinutes: 'Enter 30–240 minutes in steps of 15.' } });
    const input = screen.getByLabelText('Study time per day');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(
      '30–240 minutes, in 15-minute steps. Enter 30–240 minutes in steps of 15.',
    );
  });
});
