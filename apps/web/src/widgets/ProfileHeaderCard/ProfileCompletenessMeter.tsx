'use client';

import { Typography } from '@mui/material';

import { useProfileDraft } from '../../application/profile/ProfileDraftProvider';
import { useI18n } from '../../i18n/I18nProvider';
import type { User } from '../../lib/api/users';

import { getProfileCompleteness } from './profile-completeness';
import {
  CompletenessBar,
  CompletenessBlock,
  CompletenessCaption,
  CompletenessHeader,
  ItemsLeftHint,
} from './styled';

/**
 * Reflects unsaved edits, not just what is stored: the form publishes its live
 * values through ProfileDraftProvider, so the bar moves while fields are being
 * filled instead of only after a save round-trip.
 */
export function ProfileCompletenessMeter({ user }: { user: User }) {
  const { t } = useI18n();
  const draftCtx = useProfileDraft();
  const draft = draftCtx?.draft;

  const effectiveUser: User = draft
    ? {
        ...user,
        doctorProfile:
          user.role === 'DOCTOR'
            ? { ...(user.doctorProfile ?? { id: '' }), ...draft }
            : user.doctorProfile,
        employerProfile:
          user.role === 'EMPLOYER'
            ? { ...(user.employerProfile ?? { id: '' }), ...draft }
            : user.employerProfile,
      }
    : user;

  const { filled, total, percent } = getProfileCompleteness(effectiveUser);
  const left = total - filled;

  return (
    <CompletenessBlock>
      <CompletenessHeader direction="row" alignItems="center" justifyContent="space-between">
        <CompletenessCaption>{t('profile.completeness')}</CompletenessCaption>
        <Typography variant="body2" fontWeight={750} color="primary.dark">
          {percent}%
        </Typography>
      </CompletenessHeader>
      <CompletenessBar
        variant="determinate"
        value={percent}
        aria-label={`${t('profile.completeness')}: ${percent}%`}
      />
      {left > 0 && (
        <ItemsLeftHint variant="caption" color="text.secondary">
          {left === 1
            ? t('profile.itemLeft', { count: left })
            : t('profile.itemsLeft', { count: left })}
        </ItemsLeftHint>
      )}
    </CompletenessBlock>
  );
}
