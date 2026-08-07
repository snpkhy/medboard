import { type DoctorSearchFilter } from '@medboard/shared-types';

import { fetchDoctors } from '../../lib/api/users';
import { createServerGqlClient } from '../../lib/graphql/server';
import { AppHeader } from '../../widgets/AppHeader';

import { DoctorsView } from './DoctorsView';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 12;

type SearchParams = Record<string, string | string[] | undefined>;

function parsePage(sp: SearchParams): number {
  const raw = typeof sp.page === 'string' ? parseInt(sp.page, 10) : NaN;
  return Number.isFinite(raw) && raw > 0 ? raw : 1;
}

function buildFilter(sp: SearchParams): DoctorSearchFilter {
  const one = (k: string) => {
    const v = sp[k];
    return typeof v === 'string' && v.trim() ? v.trim() : undefined;
  };
  const page = parsePage(sp);
  const minExpRaw = parseInt(one('minExperience') ?? '', 10);
  return {
    specialization: one('specialization'),
    city: one('city'),
    minExperience: Number.isFinite(minExpRaw) && minExpRaw > 0 ? minExpRaw : undefined,
    openToRemote: sp.openToRemote === 'true' ? true : undefined,
    openToRelocation: sp.openToRelocation === 'true' ? true : undefined,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  };
}

export default async function DoctorsPage({ searchParams }: { searchParams: SearchParams }) {
  const filter = buildFilter(searchParams);
  const page = parsePage(searchParams);
  const client = await createServerGqlClient();
  const data = await fetchDoctors(filter, client);

  return (
    <>
      <AppHeader />
      <DoctorsView data={data} page={page} pageSize={PAGE_SIZE} />
    </>
  );
}
