'use client';

import { type JobSortOrder } from '@medboard/shared-types';
import { MenuItem } from '@mui/material';


import { useJobsQuery } from '../../application/jobs/JobsQueryProvider';
import { useI18n } from '../../i18n/I18nProvider';

import { SortFormControl, SortLabel, SortRow, SortSelect } from './styled';

const SORT_OPTIONS: [JobSortOrder, string][] = [
  ['NEWEST', 'jobs.sortNewest'],
  ['SALARY_DESC', 'jobs.sortSalaryDesc'],
  ['SALARY_ASC', 'jobs.sortSalaryAsc'],
];

const DEFAULT_SORT: JobSortOrder = 'NEWEST';

export function JobSortSelect() {
  const { t } = useI18n();
  const { getText, setText } = useJobsQuery();

  const value = getText('sort') || DEFAULT_SORT;

  return (
    <SortRow>
      <SortLabel component="span" id="jobs-sort-label">
        {t('jobs.sortLabel')}
      </SortLabel>
      <SortFormControl size="small">
        <SortSelect
          value={value}
          onChange={(event) => {
            const next = event.target.value as JobSortOrder;
            setText('sort', next === DEFAULT_SORT ? '' : next);
          }}
          inputProps={{ 'aria-label': t('jobs.sortAriaLabel') }}
        >
          {SORT_OPTIONS.map(([option, labelKey]) => (
            <MenuItem key={option} value={option}>
              {t(labelKey)}
            </MenuItem>
          ))}
        </SortSelect>
      </SortFormControl>
    </SortRow>
  );
}
