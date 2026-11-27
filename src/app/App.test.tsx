import { render, screen } from '@testing-library/react';

import { App } from './App';

describe('App shell', () => {
  it('renders the project identity as the page heading', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'BIKI Study Planner' }),
    ).toBeInTheDocument();
  });

  it('states that the planner workspace is not implemented yet', () => {
    render(<App />);

    expect(screen.getByText(/workspace is not implemented yet/i)).toBeInTheDocument();
  });
});
