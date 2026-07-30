'use client';

import { useI18n } from '../../i18n/I18nProvider';

import { IncompleteProfileAlert } from './styled';

export function IncompleteProfileNotice() {
  const { t } = useI18n();

  return (
    <IncompleteProfileAlert severity="warning">
      {t('profile.completePrompt')}
    </IncompleteProfileAlert>
  );
}
