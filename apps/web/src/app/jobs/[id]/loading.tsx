import { Grid, Skeleton } from '@mui/material';

import { AppHeader } from '../../../widgets/AppHeader';

import {
  AvatarSkeleton,
  BackSkeleton,
  BodySkeleton,
  DetailContainer,
  FactsSkeleton,
  FlexGrowBox,
  HeaderSkeletonRow,
  SideSkeleton,
} from './styled';

export default function JobDetailLoading() {
  return (
    <>
      <AppHeader />
      <DetailContainer maxWidth="lg">
        <BackSkeleton variant="text" width={140} height={36} />
        <Grid container spacing={5}>
          <Grid item xs={12} md={8}>
            <HeaderSkeletonRow direction="row" spacing={3} alignItems="center">
              <AvatarSkeleton variant="rounded" width={84} height={84} />
              <FlexGrowBox>
                <Skeleton variant="text" width="60%" height={48} />
                <Skeleton variant="text" width="40%" height={28} />
              </FlexGrowBox>
            </HeaderSkeletonRow>
            <FactsSkeleton variant="rounded" height={140} />
            <BodySkeleton variant="rounded" height={280} />
          </Grid>
          <Grid item xs={12} md={4}>
            <SideSkeleton variant="rounded" height={280} />
          </Grid>
        </Grid>
      </DetailContainer>
    </>
  );
}
