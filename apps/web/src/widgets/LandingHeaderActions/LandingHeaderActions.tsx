'use client';

import Link from 'next/link';

import { homePathForRole } from '../../application/auth/navigation';
import { useAuth } from '../../application/auth/useAuth';
import { useI18n } from '../../i18n/I18nProvider';

import {
  GetStartedButton,
  GoToAppButton,
  LoadingPlaceholder,
  ProfileAvatar,
  ProfileLink,
  Root,
  SignInButton,
} from './styled';

export function LandingHeaderActions() {
  const { isAuthenticated, loading, role, firstName, lastName, user } = useAuth();
  const { t } = useI18n();

  if (loading) {
    return <LoadingPlaceholder />;
  }

  if (isAuthenticated) {
    const appHome = homePathForRole(role);
    const initials =
      firstName && lastName
        ? `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
        : (user?.email?.slice(0, 2) ?? 'U').toUpperCase();

    return (
      <Root>
        <GoToAppButton component={Link} href={appHome} variant="contained" size="small">
          {t('landing.goToApp')}
        </GoToAppButton>
        <ProfileLink component={Link} href="/profile" aria-label={t('common.profile')}>
          <ProfileAvatar>{initials}</ProfileAvatar>
        </ProfileLink>
      </Root>
    );
  }

  return (
    <Root>
      <SignInButton component={Link} href="/login" variant="outlined" size="small">
        {t('common.signIn')}
      </SignInButton>
      <GetStartedButton component={Link} href="/register" variant="contained" size="small">
        {t('common.getStarted')}
      </GetStartedButton>
    </Root>
  );
}
