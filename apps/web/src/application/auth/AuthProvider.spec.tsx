import { render, screen, waitFor } from '@testing-library/react';

import { fetchAuthUser } from '../../lib/api/users';

import { AuthProvider } from './AuthProvider';
import { useAuth } from './useAuth';

const getSession = jest.fn();
const onAuthStateChange = jest.fn();
const unsubscribe = jest.fn();

jest.mock('../../lib/supabase/client', () => ({
  createClient: () => ({ auth: { getSession, onAuthStateChange, signOut: jest.fn() } }),
}));

jest.mock('../../lib/api/users', () => ({ fetchAuthUser: jest.fn() }));
const mockFetchAuthUser = fetchAuthUser as jest.MockedFunction<typeof fetchAuthUser>;

function Probe() {
  const { role, loading, isAuthenticated, firstName } = useAuth();
  return (
    <output>
      {loading ? 'loading' : `role=${role ?? 'none'} auth=${isAuthenticated} name=${firstName}`}
    </output>
  );
}

const renderProbe = () =>
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );

/** A session whose client-side metadata disagrees with the API's stored role. */
const sessionWithMetadataRole = (role: string) => ({
  data: {
    session: { user: { id: 'u1', email: 'a@b.c', user_metadata: { role, firstName: 'Meta' } } },
  },
});

beforeEach(() => {
  jest.clearAllMocks();
  onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe } } });
});

describe('AuthProvider', () => {
  it('reports a signed-out visitor once the session resolves', async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    renderProbe();

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('auth=false'));
    expect(screen.getByRole('status')).toHaveTextContent('role=none');
    expect(mockFetchAuthUser).not.toHaveBeenCalled();
  });

  it('takes the role from the API, not from Supabase metadata', async () => {
    getSession.mockResolvedValue(sessionWithMetadataRole('DOCTOR'));
    mockFetchAuthUser.mockResolvedValue({
      id: 'u1',
      email: 'a@b.c',
      role: 'EMPLOYER',
      firstName: 'Real',
      lastName: 'Name',
    });
    renderProbe();

    // Metadata claimed DOCTOR; the API is the source of truth for gating.
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('role=EMPLOYER'));
    expect(screen.getByRole('status')).toHaveTextContent('name=Real');
  });

  it('leaves the role empty when the API lookup fails, rather than trusting metadata', async () => {
    getSession.mockResolvedValue(sessionWithMetadataRole('DOCTOR'));
    mockFetchAuthUser.mockRejectedValue(new Error('network'));
    renderProbe();

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('role=none'));
    // Still signed in — only the role-gated routes should bounce.
    expect(screen.getByRole('status')).toHaveTextContent('auth=true');
  });

  it('opens exactly one session subscription for many consumers', async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    render(
      <AuthProvider>
        <Probe />
        <Probe />
        <Probe />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getAllByRole('status')).toHaveLength(3));
    expect(onAuthStateChange).toHaveBeenCalledTimes(1);
    expect(getSession).toHaveBeenCalledTimes(1);
  });

  it('unsubscribes on unmount', async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    const { unmount } = renderProbe();
    await waitFor(() => expect(getSession).toHaveBeenCalled());

    unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });
});
