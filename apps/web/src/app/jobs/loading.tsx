import { Stack } from '@mui/material';

import { AppHeader } from '../../widgets/AppHeader';

import {
  CardSkeleton,
  ContentRow,
  FiltersSkeleton,
  PageContainer,
  ResultsColumn,
  SearchSkeleton,
  SubtitleSkeleton,
  TitleSkeleton,
} from './styled';

export default function JobsLoading() {
  return (
    <>
      <AppHeader />
      <PageContainer maxWidth="lg">
        <TitleSkeleton variant="text" width={260} height={44} />
        <SubtitleSkeleton variant="text" width={380} height={24} />
        <SearchSkeleton variant="rounded" />
        <ContentRow direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 0, md: 4 }}>
          <FiltersSkeleton variant="rounded" />
          <ResultsColumn>
            <Stack spacing={2}>
              <CardSkeleton variant="rounded" height={196} />
              <CardSkeleton variant="rounded" height={196} />
              <CardSkeleton variant="rounded" height={196} />
            </Stack>
          </ResultsColumn>
        </ContentRow>
      </PageContainer>
    </>
  );
}
