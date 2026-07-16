import { Alert, Box, Container, Stack, Typography } from '@mui/material';

import { type EmploymentType, type JobFilter, type JobSortOrder, type Shift } from '@medboard/shared-types';

import { JobFilters } from '../../components/jobs/JobFilters';
import { JobList } from '../../components/jobs/JobList';
import { JobSortSelect } from '../../components/jobs/JobSortSelect';
import { JobsPagination } from '../../components/jobs/JobsPagination';
import { AppHeader } from '../../components/layout/AppHeader';
import { fetchJobs } from '../../lib/api/jobs';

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
  return {
    query: one('query'),
    specializations: many('specializations'),
    employmentTypes: many('employmentTypes') as EmploymentType[] | undefined,
    shifts: many('shifts') as Shift[] | undefined,
    remote: sp.remote === 'true' ? true : undefined,
    urgent: sp.urgent === 'true' ? true : undefined,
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
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Typography variant="h4" component="h1" fontWeight={800} sx={{ letterSpacing: '-0.03em' }} gutterBottom>
          Open positions
        </Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems="flex-start">
          <JobFilters />
          <Box sx={{ flex: 1, width: '100%' }}>
            {data === null ? (
              <Alert severity="error" sx={{ borderRadius: 3 }}>
                We couldn&apos;t load job listings right now. Please refresh the page or try again
                in a moment.
              </Alert>
            ) : (
              <>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Typography variant="body1" color="text.secondary" fontWeight={650}>
                    {data.total} {data.total === 1 ? 'job' : 'jobs'} found
                  </Typography>
                  <JobSortSelect />
                </Stack>
                <JobList jobs={data.items} />
                <JobsPagination count={Math.ceil(data.total / PAGE_SIZE)} page={page} />
              </>
            )}
          </Box>
        </Stack>
      </Container>
    </>
  );
}
