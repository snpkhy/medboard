'use client';

import { Typography } from '@mui/material';

import { useI18n } from '../../i18n/I18nProvider';

import { ProfileIntro, ProfileTitle } from './styled';

export function ProfileHeading({ role }: { role: string }) {
  const { t } = useI18n();

  return (
    <ProfileIntro>
      <ProfileTitle variant="h4" fontWeight={800}>
        {t('profile.myProfile')}
      </ProfileTitle>
      <Typography variant="body1" color="text.secondary">
        {role === 'DOCTOR' ? t('profile.doctorIntro') : t('profile.employerIntro')}
      </Typography>
    </ProfileIntro>
  );
}
