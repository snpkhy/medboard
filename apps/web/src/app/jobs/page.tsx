import {
  type EmploymentType,
  type JobFilter,
  type JobSortOrder,
  type Shift,
} from '@medboard/shared-types';

import { fetchJobs } from '../../lib/api/jobs';
import { createServerGqlClient } from '../../lib/graphql/server';
import { AppHeader } from '../../widgets/AppHeader';

import { JobsView } from './JobsView';

export const dynamic = 'force-dynamic';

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
    country: one('country'),
    remote: sp.remote === 'true' ? true : undefined,
    urgent: sp.urgent === 'true' ? true : undefined,
    salaryMin: Number.isFinite(salaryMinRaw) && salaryMinRaw > 0 ? salaryMinRaw : undefined,
    currency: one('currency'),
    sort: one('sort') as JobSortOrder | undefined,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  };
}

export default async function JobsPage({ searchParams }: { searchParams: SearchParams }) {
  const filter = buildFilter(searchParams);
  const page = parsePage(searchParams);
  const client = await createServerGqlClient();
  const data = await fetchJobs(filter, client);

  return (
    <>
      <AppHeader />
      <JobsView data={data} page={page} pageSize={PAGE_SIZE} />
    </>
  );
}
