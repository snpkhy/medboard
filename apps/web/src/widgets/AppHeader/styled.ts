'use client';

import type { ButtonTypeMap, ExtendButtonBase } from '@mui/material';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import Link from 'next/link';

export const HeaderBar = styled(AppBar)(({ theme }) =>
  theme.unstable_sx({
    height: 70,
    background:
      theme.palette.mode === 'dark' ? 'rgba(22,30,46,0.85)' : 'rgba(255,255,255,0.85)',
    backdropFilter: 'saturate(1.4) blur(12px)',
    borderBottom: '1px solid',
    borderColor: 'divider',
    color: 'text.primary',
    zIndex: theme.zIndex.drawer + 1,
  }),
);

export const HeaderContainer = styled(Container)(({ theme }) =>
  theme.unstable_sx({ px: { xs: 2, md: 3.5 } }),
);

export const HeaderToolbar = styled(Toolbar)(({ theme }) =>
  theme.unstable_sx({ height: 70, gap: { xs: 1.25, md: 3.25 } }),
);

export const BurgerButton = styled(IconButton)(({ theme }) =>
  theme.unstable_sx({ display: { xs: 'inline-flex', md: 'none' }, mr: -0.5 }),
);

export const DesktopNav = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: { xs: 'none', md: 'flex' },
    gap: 0.5,
    ml: 2,
  }),
) as typeof Box;

export const NavItem = styled(Link, {
  shouldForwardProp: (prop) => prop !== 'active',
})<{ active?: boolean }>(({ theme, active }) =>
  theme.unstable_sx({
    px: 2,
    py: 1,
    borderRadius: 999,
    fontSize: '0.9375rem',
    fontWeight: 650,
    color: active ? 'primary.dark' : 'text.secondary',
    bgcolor: active ? 'brand.tint' : 'transparent',
    textDecoration: 'none',
    transition: 'all 0.15s ease-in-out',
    '&:hover': {
      bgcolor: active ? 'brand.tint' : 'brand.hover',
      color: active ? 'primary.dark' : 'text.primary',
    },
  }),
);

export const UnreadBadge = styled(Badge)(({ theme }) =>
  theme.unstable_sx({ '& .MuiBadge-badge': { right: -14, top: '50%' } }),
);

export const Spacer = styled(Box)(({ theme }) => theme.unstable_sx({ flex: 1 }));

export const AccountBlock = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', alignItems: 'center', gap: 2 }),
);

export const AccountName = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ display: { xs: 'none', sm: 'block' } }),
);

export const AvatarButton = styled(IconButton)(({ theme }) => theme.unstable_sx({ p: 0 }));

export const AccountAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    width: 38,
    height: 38,
    bgcolor: 'primary.light',
    color: 'primary.contrastText',
    fontWeight: 750,
    fontSize: 13,
    border: '2px solid',
    borderColor: 'background.paper',
    boxShadow: `0 0 0 1.5px ${theme.palette.divider}`,
  }),
);

export const MenuHeader = styled(Box)(({ theme }) => theme.unstable_sx({ px: 2, py: 1.5 }));

/** Shared look for the guest header CTAs; the drawer carries "Sign in" on phones. */
export const AuthButton = styled(Button, {
  shouldForwardProp: (prop) => prop !== 'hideOnXs',
})<{ hideOnXs?: boolean }>(({ theme, hideOnXs }) =>
  theme.unstable_sx({
    display: hideOnXs ? { xs: 'none', sm: 'inline-flex' } : 'inline-flex',
    borderRadius: 999,
    px: { xs: 2, md: 3 },
    py: 0.75,
    fontWeight: 650,
    fontSize: '0.875rem',
    whiteSpace: 'nowrap',
    boxShadow: 'none',
  }),
) as ExtendButtonBase<ButtonTypeMap<{ hideOnXs?: boolean }>>;

export const DrawerLogoSlot = styled(Box)(({ theme }) => theme.unstable_sx({ px: 2.5, py: 1.5 }));

export const AccountMenu = styled(Menu)(({ theme }) =>
  theme.unstable_sx({
    '& .MuiMenu-paper': {
      mt: 1.5,
      borderRadius: 3,
      minWidth: 200,
      border: '1px solid',
      borderColor: 'divider',
    },
  }),
);

export const AccountMenuItem = styled(MenuItem, {
  shouldForwardProp: (prop) => prop !== 'danger',
})<{ danger?: boolean }>(({ theme, danger }) =>
  theme.unstable_sx({
    color: danger ? 'error.main' : undefined,
    '& > svg': { mr: 1.5, fontSize: 20, color: danger ? 'error.main' : 'text.secondary' },
  }),
);

export const NavDrawer = styled(Drawer)(({ theme }) =>
  theme.unstable_sx({
    '& .MuiDrawer-paper': { width: 260, pt: 1, display: 'flex', flexDirection: 'column' },
  }),
);
