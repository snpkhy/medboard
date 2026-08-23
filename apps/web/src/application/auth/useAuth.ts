import { type AuthState, useAuthContext } from './AuthProvider';

export interface UserProfile {
  id: string;
  email?: string;
  role: 'DOCTOR' | 'EMPLOYER' | 'ADMIN' | null;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string | null;
}

/**
 * App-wide auth state. Backed by `AuthProvider`, so every call site shares one
 * session subscription and one role lookup rather than issuing its own.
 */
export function useAuth(): AuthState {
  return useAuthContext();
}
