'use client';

import { Stack, Typography } from '@mui/material';

import { type JobsPage } from '@medboard/shared-types';

import { useI18n } from '../../i18n/I18nProvider';
import { JobFilters } from '../../widgets/JobFilters';
import { JobList } from '../../widgets/JobList';
import { JobSortSelect } from '../../widgets/JobSortSelect';
import { JobsPagination } from '../../widgets/JobsPagination';

import { PageContainer, PageTitle, ResultsColumn, ResultsHeader, RoundedAlert } from './styled';

interface JobsViewProps {
  data: JobsPage | null;
  page: number;
  pageSize: number;
}

export function JobsView({ data, page, pageSize }: JobsViewProps) {
  const { t } = useI18n();

  return (
    <PageContainer maxWidth="lg">
      <PageTitle variant="h4" component="h1" fontWeight={800} gutterBottom>
        {t('jobs.openPositions')}
      </PageTitle>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems="flex-start">
        <JobFilters />
        <ResultsColumn>
          {data === null ? (
            <RoundedAlert severity="error">{t('jobs.loadError')}</RoundedAlert>
          ) : (
            <>
              <ResultsHeader direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="body1" color="text.secondary" fontWeight={650}>
                  {data.total === 1
                    ? t('jobs.jobFound', { count: data.total })
                    : t('jobs.jobsFound', { count: data.total })}
                </Typography>
                <JobSortSelect />
              </ResultsHeader>
              <JobList jobs={data.items} />
              <JobsPagination count={Math.ceil(data.total / pageSize)} page={page} />
            </>
          )}
        </ResultsColumn>
      </Stack>
    </PageContainer>
  );
}
