import { Stack, Typography } from '@mui/material';

import { type EmploymentType, type JobFilter, type JobSortOrder, type Shift } from '@medboard/shared-types';

import { fetchJobs } from '../../lib/api/jobs';
import { AppHeader } from '../../widgets/AppHeader';
import { JobFilters } from '../../widgets/JobFilters';
import { JobList } from '../../widgets/JobList';
import { JobSortSelect } from '../../widgets/JobSortSelect';
import { JobsPagination } from '../../widgets/JobsPagination';

import { PageContainer, PageTitle, ResultsColumn, ResultsHeader, RoundedAlert } from './styled';

const PAGE_SIZE = 12;

type SearchParams = Record<string, string | string[] | undefined>;

function parsePage(sp: SearchParams): number {
  const raw = typeof sp.page === 'string' ? parseInt(sp.page, 10) : NaN;
  return Number.isFinite(raw) && raw > 0 ? raw : 1;
}

function buildFilter(sp: SearchParams): JobFilter {
  const one = (k: string) => (typeof sp[k] === 'string' ? (sp[k] as string) : undefined);
  const many = (k: string) => {
    const values = (one(k) ?? '').split(',').filter(Boolean);
    return values.length > 0 ? values : undefined;
  };
  const page = parsePage(sp);
  const salaryMinRaw = parseInt(one('salaryMin') ?? '', 10);
  return {
    query: one('query'),
    specializations: many('specializations'),
    employmentTypes: many('employmentTypes') as EmploymentType[] | undefined,
    shifts: many('shifts') as Shift[] | undefined,
    city: one('city'),
    remote: sp.remote === 'true' ? true : undefined,
    urgent: sp.urgent === 'true' ? true : undefined,
    salaryMin: Number.isFinite(salaryMinRaw) && salaryMinRaw > 0 ? salaryMinRaw : undefined,
    sort: one('sort') as JobSortOrder | undefined,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  };
}

export default async function JobsPage({ searchParams }: { searchParams: SearchParams }) {
  const filter = buildFilter(searchParams);
  const page = parsePage(searchParams);
  const data = await fetchJobs(filter);

  return (
    <>
      <AppHeader />
      <PageContainer maxWidth="lg">
        <PageTitle variant="h4" component="h1" fontWeight={800} gutterBottom>
          Open positions
        </PageTitle>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems="flex-start">
          <JobFilters />
          <ResultsColumn>
            {data === null ? (
              <RoundedAlert severity="error">
                We couldn&apos;t load job listings right now. Please refresh the page or try again
                in a moment.
              </RoundedAlert>
            ) : (
              <>
                <ResultsHeader
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography variant="body1" color="text.secondary" fontWeight={650}>
                    {data.total} {data.total === 1 ? 'job' : 'jobs'} found
                  </Typography>
                  <JobSortSelect />
                </ResultsHeader>
                <JobList jobs={data.items} />
                <JobsPagination count={Math.ceil(data.total / PAGE_SIZE)} page={page} />
              </>
            )}
          </ResultsColumn>
        </Stack>
      </PageContainer>
    </>
  );
}
