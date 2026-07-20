'use client';

import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import { Box, Button, Drawer, TextField, Typography } from '@mui/material';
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
    py: 0.9,
    borderRadius: '8px',
    fontSize: '0.9063rem',
    color: checked ? 'text.primary' : 'text.secondary',
    fontWeight: checked ? 600 : 400,
    transition: 'background 0.12s',
    '&:hover': { bgcolor: 'brand.canvas' },
    '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: -2 },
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
    borderColor: checked ? 'primary.main' : 'divider',
    bgcolor: checked ? 'primary.main' : 'transparent',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    transition: 'all 0.12s',
    flexShrink: 0,
  }),
);

export const CheckMarkIcon = styled(CheckRoundedIcon)(({ theme }) =>
  theme.unstable_sx({
    fontSize: 13,
  }),
);

/* FilterSection */

export const SectionRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({ py: 1.5, px: 2.25, borderBottom: '1px solid', borderColor: 'brand.tint' }),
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
    '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: 2, borderRadius: '6px' },
  }),
) as typeof Box;

export const SectionTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'brand.muted',
    fontWeight: 700,
  }),
) as typeof Typography;

export const SectionActiveCount = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ ml: 0.75, color: 'primary.main', fontWeight: 750, fontSize: 12.5 }),
) as typeof Typography;

export const SectionExpandIcon = styled(ExpandMoreRoundedIcon, {
  shouldForwardProp: (prop) => prop !== 'open',
})<{ open?: boolean }>(({ theme, open }) =>
  theme.unstable_sx({
    fontSize: 20,
    color: 'brand.muted',
    transform: open ? 'rotate(180deg)' : 'none',
    transition: 'transform 0.18s',
  }),
);

export const SectionContent = styled(Box)(({ theme }) => theme.unstable_sx({ pt: 1 }));

/* CheckList */

export const CheckListColumn = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', flexDirection: 'column', gap: 0.25 }),
);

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
    py: 0.75,
    '&:hover': { textDecoration: 'underline' },
  }),
) as typeof Typography;

/* DebouncedParamField */

/** Former `InputProps.sx = { borderRadius: '12px' }` on the field's input root. */
export const RoundedTextField = styled(TextField)(({ theme }) =>
  theme.unstable_sx({
    '& .MuiInputBase-root': { borderRadius: '12px' },
  }),
);

/* Panel */

export const PanelRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: '18px',
    boxShadow: '0 1px 2px rgba(30,50,80,0.06)',
    overflow: 'hidden',
  }),
);

export const PanelHeader = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    px: 2.25,
    pt: 2,
    pb: 0.5,
  }),
);

export const PanelTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em' }),
);

export const ClearAllButton = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    border: 0,
    bgcolor: 'transparent',
    color: 'primary.main',
    fontFamily: 'inherit',
    fontWeight: 650,
    fontSize: '0.8438rem',
    cursor: 'pointer',
    p: 0,
  }),
) as typeof Typography;

export const SearchBox = styled(Box)(({ theme }) =>
  theme.unstable_sx({ p: 2.25, borderBottom: '1px solid', borderColor: 'brand.tint' }),
);

export const LocationPayColumn = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', flexDirection: 'column', gap: 1.75, pt: 0.5, pb: 0.5 }),
);

export const TogglesBox = styled(Box)(({ theme }) => theme.unstable_sx({ py: 2, px: 2.25 }));

/* Mobile + desktop wrappers */

export const MobileBar = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: { xs: 'block', md: 'none' }, width: '100%' }),
);

export const MobileFiltersButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ bgcolor: 'background.paper' }),
);

/** Former `PaperProps.sx` on the mobile drawer. */
export const MobileDrawer = styled(Drawer)(({ theme }) =>
  theme.unstable_sx({
    '& .MuiDrawer-paper': { width: 312, p: 1.5, bgcolor: 'background.default' },
  }),
);

export const DesktopAside = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: 276,
    flexShrink: 0,
    position: 'sticky',
    top: 86,
    alignSelf: 'start',
    display: { xs: 'none', md: 'block' },
  }),
) as typeof Box;
