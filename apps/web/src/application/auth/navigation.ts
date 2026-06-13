import type { UserProfile } from './useAuth';

type Role = UserProfile['role'];

/**
 * Where a signed-in user lands when entering the app. Centralizes the
 * role → route policy so UI components don't hard-code backend role strings.
 */
export function homePathForRole(role: Role): string {
  switch (role) {
    case 'EMPLOYER':
      return '/dashboard';
    case 'DOCTOR':
      return '/jobs';
    default:
      return '/jobs';
  }
}
