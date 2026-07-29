'use client';

import { Alert, Box, Container, LinearProgress, Skeleton, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const PageContainer = styled(Container)(({ theme }) =>
  theme.unstable_sx({ py: { xs: 3.5, md: 6 } }),
);

export const PageHeader = styled(Box)(({ theme }) => theme.unstable_sx({ mb: 3 }));

export const PageTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.03em', mb: 0.75 }),
) as typeof Typography;

export const PageSubtitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'text.secondary', maxWidth: 560 }),
);

/**
 * Search sits above the two-column split so it spans the full width and is the
 * first thing reachable on mobile, where the filter panel is behind a drawer.
 */
export const SearchRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ mb: { xs: 2.5, md: 3.5 }, maxWidth: 720 }),
);

export const ContentRow = styled(Stack)(({ theme }) =>
  theme.unstable_sx({ alignItems: 'flex-start' }),
) as typeof Stack;

export const ResultsColumn = styled(Box)(({ theme }) =>
  theme.unstable_sx({ flex: 1, width: '100%', minWidth: 0, position: 'relative' }),
);

/**
 * Two rows on mobile (count, then full-width controls) and a single row from
 * `sm` up. Relying on flex-wrap instead left the controls stranded mid-row.
 */
export const ResultsHeader = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    flexDirection: { xs: 'column', sm: 'row' },
    alignItems: { xs: 'stretch', sm: 'center' },
    justifyContent: 'space-between',
    gap: { xs: 1.25, sm: 1.5 },
    mb: 2,
  }),
);

export const ResultsCount = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 650, color: 'text.secondary', flexShrink: 0 }),
);

export const ResultsControls = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    // Filters + sort share the row evenly on mobile; natural width on desktop.
    '& > *': { flex: { xs: 1, sm: '0 0 auto' }, minWidth: 0 },
  }),
);

/** Thin progress line pinned above the list while a filter change is in flight. */
export const PendingBar = styled(LinearProgress)(({ theme }) =>
  theme.unstable_sx({
    position: 'absolute',
    top: -6,
    left: 0,
    right: 0,
    height: 3,
    borderRadius: 999,
    zIndex: 2,
  }),
);

/**
 * Dims and freezes the current results during a filter transition, so stale rows
 * read as stale instead of looking clickable.
 */
export const ResultsSurface = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'pending',
})<{ pending?: boolean }>(({ theme, pending }) =>
  theme.unstable_sx({
    transition: 'opacity 0.18s ease',
    opacity: pending ? 0.45 : 1,
    pointerEvents: pending ? 'none' : 'auto',
  }),
);

/** Announces result-count changes to screen readers without showing twice. */
export const VisuallyHidden = styled('span')({
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
});

export const RoundedAlert = styled(Alert)(({ theme }) => theme.unstable_sx({ borderRadius: 3 }));

/* Loading skeletons */

export const TitleSkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ mb: 1 }));

export const SubtitleSkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ mb: 3 }));

export const SearchSkeleton = styled(Skeleton)(({ theme }) =>
  theme.unstable_sx({
    height: 52,
    maxWidth: 720,
    borderRadius: 999,
    mb: { xs: 2.5, md: 3.5 },
  }),
);

export const FiltersSkeleton = styled(Skeleton)(({ theme }) =>
  theme.unstable_sx({
    width: 284,
    height: 560,
    borderRadius: '18px',
    display: { xs: 'none', md: 'block' },
    flexShrink: 0,
  }),
);

export const CardSkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ borderRadius: 4 }));
