'use client';

import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded';
import { IconButton, Tooltip } from '@mui/material';

import { useAuth } from '../../application/auth/useAuth';
import { useSavedJob } from '../../application/jobs/useSavedJobs';

interface Props {
  jobId: string;
  size?: 'small' | 'medium';
}

/** Bookmark toggle shown to doctors only. Renders nothing for guests/employers. */
export function SaveJobButton({ jobId, size = 'small' }: Props) {
  const { role, isAuthenticated, loading } = useAuth();
  const enabled = !loading && isAuthenticated && role === 'DOCTOR';
  const { saved, busy, toggle } = useSavedJob(jobId, enabled);

  if (!enabled) return null;

  return (
    <Tooltip title={saved ? 'Remove from saved' : 'Save job'}>
      <IconButton
        size={size}
        aria-label={saved ? 'Remove job from saved' : 'Save job'}
        aria-pressed={saved}
        disabled={busy}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void toggle();
        }}
        sx={{
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: saved ? 'primary.light' : 'divider',
          color: saved ? 'primary.main' : 'text.secondary',
          '&:hover': { bgcolor: '#F6F8FB', color: 'primary.main' },
        }}
      >
        {saved ? (
          <BookmarkRoundedIcon fontSize="inherit" />
        ) : (
          <BookmarkBorderRoundedIcon fontSize="inherit" />
        )}
      </IconButton>
    </Tooltip>
  );
}
