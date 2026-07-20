'use client';

import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded';
import { Tooltip } from '@mui/material';

import { useAuth } from '../../application/auth/useAuth';
import { useSavedJob } from '../../application/jobs/useSavedJobs';
import { useI18n } from '../../i18n/I18nProvider';

import { SaveIconButton } from './styled';

interface Props {
  jobId: string;
  size?: 'small' | 'medium';
}

/** Bookmark toggle shown to doctors only. Renders nothing for guests/employers. */
export function SaveJobButton({ jobId, size = 'small' }: Props) {
  const { t } = useI18n();
  const { role, isAuthenticated, loading } = useAuth();
  const enabled = !loading && isAuthenticated && role === 'DOCTOR';
  const { saved, busy, toggle } = useSavedJob(jobId, enabled);

  if (!enabled) return null;

  return (
    <Tooltip title={saved ? t('jobs.removeFromSaved') : t('jobs.saveJob')}>
      <SaveIconButton
        size={size}
        saved={saved}
        aria-label={saved ? t('jobs.removeFromSaved') : t('jobs.saveJob')}
        aria-pressed={saved}
        disabled={busy}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void toggle();
        }}
      >
        {saved ? (
          <BookmarkRoundedIcon fontSize="inherit" />
        ) : (
          <BookmarkBorderRoundedIcon fontSize="inherit" />
        )}
      </SaveIconButton>
    </Tooltip>
  );
}
