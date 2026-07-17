import { render, screen } from '@testing-library/react';

import { useAuth } from '../../application/auth/useAuth';

import { LandingHeaderActions } from './LandingHeaderActions';

jest.mock('../../application/auth/useAuth');

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

type AuthState = Partial<ReturnType<typeof useAuth>>;

function setAuth(state: AuthState) {
  mockUseAuth.mockReturnValue({
    user: null,
    role: null,
    firstName: '',
    lastName: '',
    loading: false,
    isAuthenticated: false,
    logout: jest.fn(),
    ...state,
  } as ReturnType<typeof useAuth>);
}

describe('LandingHeaderActions', () => {
  afterEach(() => jest.clearAllMocks());

  it('renders no auth buttons while loading (reserves a spacer)', () => {
    setAuth({ loading: true });
    render(<LandingHeaderActions />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText('Sign in')).not.toBeInTheDocument();
    expect(screen.queryByText('Go to app')).not.toBeInTheDocument();
  });

  it('shows sign in / get started links when logged out', () => {
    setAuth({ isAuthenticated: false });
    render(<LandingHeaderActions />);

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'Get started' })).toHaveAttribute('href', '/register');
    expect(screen.queryByText('Go to app')).not.toBeInTheDocument();
  });

  it('shows "Go to app" -> /dashboard plus initials avatar for an employer', () => {
    setAuth({
      isAuthenticated: true,
      role: 'EMPLOYER',
      firstName: 'Alice',
      lastName: 'Brown',
      user: { email: 'alice@example.com' },
    });
    render(<LandingHeaderActions />);

    expect(screen.getByRole('link', { name: 'Go to app' })).toHaveAttribute('href', '/dashboard');
    expect(screen.getByText('AB')).toBeInTheDocument();
    expect(screen.queryByText('Sign in')).not.toBeInTheDocument();
  });

  it('points "Go to app" at /jobs for a doctor', () => {
    setAuth({
      isAuthenticated: true,
      role: 'DOCTOR',
      firstName: 'Dana',
      lastName: 'Cruz',
      user: { email: 'dana@example.com' },
    });
    render(<LandingHeaderActions />);

    expect(screen.getByRole('link', { name: 'Go to app' })).toHaveAttribute('href', '/jobs');
    expect(screen.getByText('DC')).toBeInTheDocument();
  });

  it('falls back to email initials when no name is set', () => {
    setAuth({
      isAuthenticated: true,
      role: 'DOCTOR',
      firstName: '',
      lastName: '',
      user: { email: 'zoe@example.com' },
    });
    render(<LandingHeaderActions />);
    expect(screen.getByText('ZO')).toBeInTheDocument();
  });
});
