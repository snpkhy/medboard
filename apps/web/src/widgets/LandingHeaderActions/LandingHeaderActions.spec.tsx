import { render, screen } from '@testing-library/react';

import { useAuth } from '../../application/auth/useAuth';
import { I18nProvider } from '../../i18n/I18nProvider';

import { LandingHeaderActions } from './LandingHeaderActions';

jest.mock('../../application/auth/useAuth');

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

// LandingHeaderActions uses useI18n(); default locale is English so the
// assertions below still match the English source strings.
const renderWithI18n = (ui: React.ReactElement) =>
  render(ui, { wrapper: ({ children }) => <I18nProvider>{children}</I18nProvider> });

// `user` is loosened to a minimal shape — tests only read email/initials.
type AuthState = Partial<Omit<ReturnType<typeof useAuth>, 'user'>> & {
  user?: { email: string } | null;
};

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
    renderWithI18n(<LandingHeaderActions />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText('Sign in')).not.toBeInTheDocument();
    expect(screen.queryByText('Go to app')).not.toBeInTheDocument();
  });

  it('shows sign in / get started links when logged out', () => {
    setAuth({ isAuthenticated: false });
    renderWithI18n(<LandingHeaderActions />);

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
    renderWithI18n(<LandingHeaderActions />);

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
    renderWithI18n(<LandingHeaderActions />);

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
    renderWithI18n(<LandingHeaderActions />);
    expect(screen.getByText('ZO')).toBeInTheDocument();
  });
});
