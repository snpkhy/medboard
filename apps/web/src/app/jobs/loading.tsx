import { Stack } from '@mui/material';

import { AppHeader } from '../../widgets/AppHeader';

import {
  CardSkeleton,
  FiltersSkeleton,
  PageContainer,
  ResultsColumn,
  TitleSkeleton,
} from './styled';

export default function JobsLoading() {
  return (
    <>
      <AppHeader />
      <PageContainer maxWidth="lg">
        <TitleSkeleton variant="text" width={260} height={48} />
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems="flex-start">
          <FiltersSkeleton variant="rounded" />
          <ResultsColumn>
            <Stack spacing={2}>
              <CardSkeleton variant="rounded" height={190} />
              <CardSkeleton variant="rounded" height={190} />
              <CardSkeleton variant="rounded" height={190} />
            </Stack>
          </ResultsColumn>
        </Stack>
      </PageContainer>
    </>
  );
}
