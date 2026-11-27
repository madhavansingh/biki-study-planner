import { render, screen } from '@testing-library/react';

import { App } from './App';

describe('App shell', () => {
  it('renders the workspace heading and the three areas', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Plan your week before the exam.',
    );
    expect(screen.getByRole('region', { name: 'Build your study week' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Progress' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Your study week' })).toBeInTheDocument();
  });

  it('starts in the first-visit state with a clear next action', () => {
    render(<App />);
    expect(screen.getByText('No study plan yet')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start with your exam date' })).toBeInTheDocument();
  });

  it('keeps developer tools outside the main landmark', () => {
    render(<App />);
    const tools = screen.getByRole('complementary', { name: 'Developer tools' });
    expect(screen.getByRole('main')).not.toContainElement(tools);
  });
});
