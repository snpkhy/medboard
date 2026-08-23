'use client';

import { type JobsPage } from '@medboard/shared-types';
import { useState } from 'react';


import { JobsQueryProvider, useJobsQuery } from '../../application/jobs/JobsQueryProvider';
import { useI18n } from '../../i18n/I18nProvider';
import { ActiveFilterChips } from '../../widgets/ActiveFilterChips';
import { JobFilters, JobFiltersTrigger } from '../../widgets/JobFilters';
import { JobList } from '../../widgets/JobList';
import { JobSearchBar } from '../../widgets/JobSearchBar';
import { JobSortSelect } from '../../widgets/JobSortSelect';
import { JobsPagination } from '../../widgets/JobsPagination';

import {
  ContentRow,
  PageContainer,
  PageHeader,
  PageSubtitle,
  PageTitle,
  PendingBar,
  ResultsColumn,
  ResultsControls,
  ResultsCount,
  ResultsHeader,
  ResultsSurface,
  RoundedAlert,
  SearchRow,
  VisuallyHidden,
} from './styled';

interface JobsViewProps {
  data: JobsPage | null;
  page: number;
  pageSize: number;
}

function JobsContent({ data, page, pageSize }: JobsViewProps) {
  const { t } = useI18n();
  const { isPending } = useJobsQuery();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const countLabel =
    data &&
    (data.total === 1
      ? t('jobs.jobFound', { count: 1 })
      : t('jobs.jobsFound', { count: data.total }));

  return (
    <PageContainer maxWidth="lg">
      <PageHeader>
        <PageTitle variant="h4" component="h1" fontWeight={800}>
          {t('jobs.openPositions')}
        </PageTitle>
        <PageSubtitle variant="body1">{t('jobs.pageSubtitle')}</PageSubtitle>
      </PageHeader>

      <SearchRow>
        <JobSearchBar />
      </SearchRow>

      <ContentRow direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 0, md: 4 }}>
        <JobFilters mobileOpen={filtersOpen} onCloseMobile={() => setFiltersOpen(false)} />

        <ResultsColumn>
          {isPending && <PendingBar />}

          {data === null ? (
            <RoundedAlert severity="error">{t('jobs.loadError')}</RoundedAlert>
          ) : (
            <>
              <ResultsHeader>
                <ResultsCount variant="body1">{countLabel}</ResultsCount>
                <ResultsControls>
                  <JobFiltersTrigger onClick={() => setFiltersOpen(true)} />
                  <JobSortSelect />
                </ResultsControls>
              </ResultsHeader>

              <ActiveFilterChips />

              {/* Result changes are announced once, from here rather than the
                  visible count, so the message can name the pending state too. */}
              <VisuallyHidden role="status" aria-live="polite">
                {isPending ? t('jobs.updatingResults') : countLabel}
              </VisuallyHidden>

              <ResultsSurface pending={isPending} aria-busy={isPending}>
                <JobList jobs={data.items} />
                <JobsPagination count={Math.ceil(data.total / pageSize)} page={page} />
              </ResultsSurface>
            </>
          )}
        </ResultsColumn>
      </ContentRow>
    </PageContainer>
  );
}

export function JobsView(props: JobsViewProps) {
  return (
    <JobsQueryProvider>
      <JobsContent {...props} />
    </JobsQueryProvider>
  );
}
