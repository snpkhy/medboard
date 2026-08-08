'use client';

import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import { Badge, Box, Button, Drawer, IconButton, TextField, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

/* CheckRow */

export const CheckRowRoot = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'checked',
})<{ checked?: boolean }>(({ theme, checked }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    cursor: 'pointer',
    px: 1,
    // Comfortable tap target — filter rows are the most-tapped thing on mobile.
    py: { xs: 1.1, md: 0.9 },
    borderRadius: '8px',
    fontSize: '0.9063rem',
    lineHeight: 1.35,
    color: checked ? 'text.primary' : 'text.secondary',
    fontWeight: checked ? 650 : 400,
    transition: 'background-color 0.12s, color 0.12s',
    '&:hover': { bgcolor: 'brand.hover' },
    '&:focus-visible': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: -2,
    },
  }),
);

export const CheckBoxSquare = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'checked',
})<{ checked?: boolean }>(({ theme, checked }) =>
  theme.unstable_sx({
    width: 19,
    height: 19,
    borderRadius: '6px',
    border: '1.6px solid',
    borderColor: checked ? 'primary.main' : 'brand.borderStrong',
    bgcolor: checked ? 'primary.main' : 'transparent',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'primary.contrastText',
    transition: 'all 0.12s',
    flexShrink: 0,
  }),
);

export const CheckMarkIcon = styled(CheckRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 13 }),
);

/** Pushes the per-option result hint to the right edge of the row. */
export const CheckRowLabel = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
);

/* FilterSection */

export const SectionRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    py: 1.5,
    px: 2.25,
    borderBottom: '1px solid',
    borderColor: 'divider',
    '&:last-of-type': { borderBottom: 0 },
  }),
);

export const SectionToggle = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    border: 0,
    bgcolor: 'transparent',
    cursor: 'pointer',
    fontFamily: 'inherit',
    px: 0,
    py: 0.5,
    '&:focus-visible': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: 2,
      borderRadius: '6px',
    },
  }),
) as typeof Box;

export const SectionTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: 12.5,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: 'text.secondary',
    fontWeight: 700,
    display: 'inline-flex',
    alignItems: 'center',
  }),
) as typeof Typography;

/** Filled pill instead of bare text — reads as a count badge, not a stray number. */
export const SectionActiveCount = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    ml: 0.875,
    minWidth: 18,
    height: 18,
    px: 0.5,
    borderRadius: 999,
    bgcolor: 'primary.main',
    color: 'primary.contrastText',
    fontWeight: 750,
    fontSize: 11,
    lineHeight: '18px',
    textAlign: 'center',
  }),
) as typeof Typography;

export const SectionExpandIcon = styled(ExpandMoreRoundedIcon, {
  shouldForwardProp: (prop) => prop !== 'open',
})<{ open?: boolean }>(({ theme, open }) =>
  theme.unstable_sx({
    fontSize: 20,
    color: 'text.secondary',
    transform: open ? 'rotate(180deg)' : 'none',
    transition: 'transform 0.18s',
  }),
);

export const SectionContent = styled(Box)(({ theme }) => theme.unstable_sx({ pt: 1 }));

/* CheckList */

export const CheckListColumn = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', flexDirection: 'column', gap: 0.25 }),
);

export const CategorySelectWrapper = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    mb: 1.25,
  }),
);

export const SpecialtySearchField = styled(TextField)(({ theme }) =>
  theme.unstable_sx({
    mb: 0.75,
    '& .MuiInputBase-root': { borderRadius: '10px', fontSize: '0.875rem' },
  }),
);

/** Expands the option list inline — deliberately not a scroll container, so the
 * wheel keeps scrolling the page instead of being trapped by the sidebar. */
export const ShowAllButton = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    border: 0,
    bgcolor: 'transparent',
    color: 'primary.main',
    fontFamily: 'inherit',
    fontWeight: 650,
    fontSize: '0.8438rem',
    cursor: 'pointer',
    textAlign: 'left',
    px: 1,
    py: 0.875,
    '&:hover': { textDecoration: 'underline' },
    '&:focus-visible': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: 2,
      borderRadius: '6px',
    },
  }),
) as typeof Typography;

/* Pill multi-select now lives in ui-kit/TogglePillGroup — shared with the
   doctor profile's job-search preferences. */

/**
 * Remote / urgent live at the top of the panel on a tinted strip: they are the
 * highest-value one-tap filters and the tint breaks up an otherwise flat stack.
 */
export const QuickFilterStrip = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    flexWrap: 'wrap',
    gap: 0.75,
    px: 2.25,
    py: 1.75,
    bgcolor: 'brand.canvas',
    borderBottom: '1px solid',
    borderColor: 'divider',
  }),
);

export const NoMatchText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ px: 1, py: 1.25, fontSize: '0.8438rem', color: 'text.secondary' }),
);

/* Panel */

export const PanelRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: '18px',
    boxShadow: theme.shadows[1],
    overflow: 'hidden',
  }),
);

/** Inside the mobile drawer the panel fills the sheet and scrolls its own body. */
export const DrawerPanelLayout = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  }),
);

export const DrawerHeader = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
    px: 2.25,
    py: 1.75,
    borderBottom: '1px solid',
    borderColor: 'divider',
    flexShrink: 0,
  }),
);

export const DrawerCloseButton = styled(IconButton)(({ theme }) =>
  theme.unstable_sx({ color: 'text.secondary', mr: -0.75 }),
);

export const DrawerScrollArea = styled(Box)(({ theme }) =>
  theme.unstable_sx({ flex: 1, overflowY: 'auto', overscrollBehavior: 'contain' }),
);

export const DrawerFooter = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    gap: 1.25,
    px: 2.25,
    py: 2,
    borderTop: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    flexShrink: 0,
    // Keeps the actions clear of the iOS home indicator.
    pb: 'calc(16px + env(safe-area-inset-bottom))',
  }),
);

export const DrawerFooterButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ flex: 1, fontWeight: 700 }),
);

export const PanelHeader = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1,
    px: 2.25,
    pt: 2,
    pb: 1.25,
    borderBottom: '1px solid',
    borderColor: 'divider',
  }),
);

export const PanelTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: 16,
    fontWeight: 800,
    letterSpacing: '-0.02em',
    display: 'inline-flex',
    alignItems: 'center',
  }),
) as typeof Typography;

export const ClearAllButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    px: 1.25,
    py: 0.25,
    minWidth: 0,
    fontSize: '0.8438rem',
    fontWeight: 700,
  }),
);

export const LocationPayColumn = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, pb: 0.5 }),
);

/* Mobile + desktop wrappers */

/**
 * The responsive hide lives on the badge wrapper, not the button: hiding only
 * the button leaves the badge floating over the sort control on desktop.
 */
export const MobileFiltersBadge = styled(Badge)(({ theme }) =>
  theme.unstable_sx({
    display: { xs: 'inline-flex', md: 'none' },
    width: { xs: '100%', sm: 'auto' },
  }),
);

export const MobileFiltersButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'background.paper',
    // Shares the controls row evenly with the sort select on small screens.
    width: { xs: '100%', sm: 'auto' },
  }),
);

export const MobileDrawer = styled(Drawer)(({ theme }) =>
  theme.unstable_sx({
    // AppHeader sits at `zIndex.drawer + 1`, so a plain drawer would slide in
    // *behind* it and lose its own header. This is a temporary overlay, so it
    // belongs at modal level — above the app bar, backdrop included.
    zIndex: 'modal',
    '& .MuiDrawer-paper': {
      width: 'min(340px, 88vw)',
      borderRadius: 0,
      bgcolor: 'background.paper',
    },
  }),
);

/**
 * Sticky, but with no scroll container of its own: a second scrollable region
 * here would swallow wheel events aimed at the page. The panel is kept short
 * enough to fit instead (pills + inline expansion rather than long lists).
 */
export const DesktopAside = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: 284,
    flexShrink: 0,
    position: 'sticky',
    top: 86,
    alignSelf: 'start',
    display: { xs: 'none', md: 'block' },
  }),
) as typeof Box;
