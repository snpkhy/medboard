'use client';

import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { IconButton, InputAdornment } from '@mui/material';

import { useJobsQuery } from '../../application/jobs/JobsQueryProvider';
import { useI18n } from '../../i18n/I18nProvider';

import { SearchField } from './styled';

/**
 * Primary search input for the jobs page. Promoted out of the filter sidebar so
 * it is reachable on mobile without opening the drawer.
 */
export function JobSearchBar() {
  const { t } = useI18n();
  const { getText, setText } = useJobsQuery();
  const query = getText('query');

  return (
    <SearchField
      value={query}
      onCommit={(value) => setText('query', value)}
      placeholder={t('jobs.searchPlaceholder')}
      inputProps={{ 'aria-label': t('jobs.searchAriaLabel'), enterKeyHint: 'search' }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchRoundedIcon />
          </InputAdornment>
        ),
        endAdornment: query ? (
          <InputAdornment position="end">
            <IconButton
              size="small"
              aria-label={t('jobs.clearSearch')}
              onClick={() => setText('query', '')}
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ) : undefined,
      }}
      fullWidth
    />
  );
}
