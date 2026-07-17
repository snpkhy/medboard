import { render, screen } from '@testing-library/react';

import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders the title and description', () => {
    render(<EmptyState title="Nothing here" description="Come back later." />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Come back later.')).toBeInTheDocument();
  });

  it('renders an action link with the given href when actionLabel + actionHref provided', () => {
    render(<EmptyState title="No jobs" actionLabel="Clear filters" actionHref="/jobs" />);
    const link = screen.getByRole('link', { name: 'Clear filters' });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/jobs');
  });

  it('renders a button (not a link) when actionLabel provided without actionHref', () => {
    const onAction = jest.fn();
    render(<EmptyState title="No jobs" actionLabel="Retry" onAction={onAction} />);
    const button = screen.getByRole('button', { name: 'Retry' });
    expect(button).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('renders no action button when actionLabel is omitted', () => {
    render(<EmptyState title="No jobs" description="Nothing." />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('uses the h6 typography variant for the title at the default (large) size', () => {
    render(<EmptyState title="Large title" />);
    const title = screen.getByText('Large title');
    expect(title).toHaveClass('MuiTypography-h6');
    expect(title).not.toHaveClass('MuiTypography-subtitle1');
  });

  it('uses the subtitle1 typography variant for the title when size is compact', () => {
    render(<EmptyState size="compact" title="Compact title" />);
    const title = screen.getByText('Compact title');
    expect(title).toHaveClass('MuiTypography-subtitle1');
    expect(title).not.toHaveClass('MuiTypography-h6');
  });

  it('does not render the description element when none is given', () => {
    render(<EmptyState title="Only title" />);
    expect(screen.getByText('Only title')).toBeInTheDocument();
    // No stray paragraph text beyond the title.
    expect(screen.queryByText(/come back/i)).not.toBeInTheDocument();
  });
});
