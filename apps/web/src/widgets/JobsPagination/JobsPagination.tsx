'use client';

import { Pagination } from '@mui/material';

import { useJobsQuery } from '../../application/jobs/JobsQueryProvider';
import { useI18n } from '../../i18n/I18nProvider';

import { PaginationRow } from './styled';

interface Props {
  count: number;
  page: number;
}

export function JobsPagination({ count, page }: Props) {
  const { t } = useI18n();
  const { goToPage } = useJobsQuery();

  if (count <= 1) return null;

  return (
    <PaginationRow>
      <Pagination
        count={count}
        page={page}
        onChange={(_event, value) => {
          goToPage(value);
          // A new page of results starts at the top, not mid-list.
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        color="primary"
        shape="rounded"
        siblingCount={0}
        boundaryCount={1}
        getItemAriaLabel={(type, itemPage) =>
          type === 'page' ? `${t('jobs.paginationAriaLabel')} ${itemPage}` : type
        }
        aria-label={t('jobs.paginationAriaLabel')}
      />
    </PaginationRow>
  );
}
