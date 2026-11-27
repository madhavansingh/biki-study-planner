import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';

import { ConfigurationPanel } from './ConfigurationPanel';

type Props = ComponentProps<typeof ConfigurationPanel>;

function renderPanel(overrides: Partial<Props> = {}) {
  const props: Props = {
    draft: { examDate: '', dailyMinutes: '120', subjects: ['Science'], adjustWhenBehind: true },
    visibleErrors: {},
    allErrors: { examDate: 'Exam date is required.' },
    examDateHint: 'Must be after today, Mon, 7 Dec 2026.',
    examDateMin: '2026-12-08',
    onExamDateChange: vi.fn(),
    onDailyMinutesChange: vi.fn(),
    onSubjectToggle: vi.fn(),
    onReplanningChange: vi.fn(),
    onFieldBlur: vi.fn(),
    canGenerate: false,
    isSubmitting: false,
    generateBlocker: 'To generate your plan, choose a valid exam date.',
    onSubmit: vi.fn(),
    ...overrides,
  };
  render(<ConfigurationPanel {...props} />);
  return props;
}

describe('ConfigurationPanel', () => {
  it('renders every required control with an accessible name', () => {
    renderPanel();
    expect(screen.getByLabelText('Exam date')).toHaveAttribute('min', '2026-12-08');
    expect(screen.getByLabelText('Study time per day')).toHaveValue(120);
    for (const subject of ['Mathematics', 'Science', 'English', 'History']) {
      expect(screen.getByRole('checkbox', { name: subject })).toBeInTheDocument();
    }
    expect(
      screen.getByRole('switch', { name: 'Adjust future sessions when I fall behind' }),
    ).toHaveAttribute('aria-checked', 'true');
  });

  it('disables Generate and explains why when it cannot generate', () => {
    const props = renderPanel();
    const generate = screen.getByRole('button', { name: /generate plan/i });
    expect(generate).toBeDisabled();
    expect(generate).toHaveAccessibleDescription(
      'To generate your plan, choose a valid exam date.',
    );
    fireEvent.click(generate);
    expect(props.onSubmit).not.toHaveBeenCalled();
  });

  it('enables Generate and submits when allowed', () => {
    const props = renderPanel({ canGenerate: true, generateBlocker: null, allErrors: {} });
    fireEvent.click(screen.getByRole('button', { name: /generate plan/i }));
    expect(props.onSubmit).toHaveBeenCalledTimes(1);
  });

  it('shows a submitting state on the button', () => {
    renderPanel({ isSubmitting: true, canGenerate: false });
    expect(screen.getByRole('button', { name: /generate plan/i })).toHaveAccessibleDescription(
      'Checking your settings…',
    );
  });

  it('commits stepper and preset changes, but not raw typing', () => {
    const props = renderPanel();
    fireEvent.click(screen.getByRole('button', { name: 'Increase by 15 minutes' }));
    expect(props.onDailyMinutesChange).toHaveBeenLastCalledWith('135', { commit: true });
    fireEvent.click(screen.getByRole('button', { name: '1 h per day' }));
    expect(props.onDailyMinutesChange).toHaveBeenLastCalledWith('60', { commit: true });
    fireEvent.change(screen.getByLabelText('Study time per day'), { target: { value: '9' } });
    expect(props.onDailyMinutesChange).toHaveBeenLastCalledWith('9', { commit: false });
  });

  it('disables the steppers at the 30 and 240 minute bounds', () => {
    renderPanel({
      draft: { examDate: '', dailyMinutes: '240', subjects: [], adjustWhenBehind: true },
    });
    expect(screen.getByRole('button', { name: 'Increase by 15 minutes' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Decrease by 15 minutes' })).toBeEnabled();
  });

  it('links a visible field error to its control', () => {
    renderPanel({ visibleErrors: { dailyMinutes: 'Enter 30–240 minutes in steps of 15.' } });
    const input = screen.getByLabelText('Study time per day');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(
      '30–240 minutes, in 15-minute steps. Enter 30–240 minutes in steps of 15.',
    );
  });
});
