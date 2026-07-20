import Link from 'next/link';

import { AppHeader } from '../widgets/AppHeader';

import {
  CenteredPage,
  NotFoundActions,
  NotFoundCode,
  NotFoundTitle,
  PageLead,
  WideButton,
} from './styled';

export default function NotFound() {
  return (
    <>
      <AppHeader />
      <CenteredPage maxWidth="sm">
        <NotFoundCode>
          404
        </NotFoundCode>
        <NotFoundTitle variant="h4" fontWeight={800}>
          Page not found
        </NotFoundTitle>
        <PageLead variant="body1" color="text.secondary">
          The page you are looking for doesn&apos;t exist or may have been removed —
          for example, a job posting that is no longer available.
        </PageLead>
        <NotFoundActions>
          <WideButton component={Link} href="/jobs" variant="contained">
            Browse jobs
          </WideButton>
          <WideButton component={Link} href="/" variant="outlined">
            Go home
          </WideButton>
        </NotFoundActions>
      </CenteredPage>
    </>
  );
}
