'use client';

import {
  CenteredActions,
  CenteredPage,
  ErrorIcon,
  ErrorTitle,
  PageLead,
  WideButton,
} from './styled';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <CenteredPage maxWidth="sm">
      <ErrorIcon />
      <ErrorTitle variant="h4" fontWeight={800}>
        Something went wrong
      </ErrorTitle>
      <PageLead variant="body1" color="text.secondary">
        An unexpected error occurred while loading this page. It&apos;s not you — please try again,
        and if the problem persists, come back a bit later.
      </PageLead>
      <CenteredActions>
        <WideButton onClick={reset} variant="contained">
          Try again
        </WideButton>
        <WideButton href="/" variant="outlined">
          Go home
        </WideButton>
      </CenteredActions>
    </CenteredPage>
  );
}
