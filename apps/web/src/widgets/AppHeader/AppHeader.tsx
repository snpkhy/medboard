'use client';

import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import ExitToAppRoundedIcon from '@mui/icons-material/ExitToAppRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import { List, ListItemButton, ListItemText, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState } from 'react';

import { useAuth } from '../../application/auth/useAuth';
import { useUnreadCount } from '../../application/chats/useUnreadCount';
import { Logo } from '../../ui-kit/Logo';

import {
  AccountAvatar,
  AccountBlock,
  AccountMenu,
  AccountMenuItem,
  AccountName,
  AuthButton,
  AvatarButton,
  BurgerButton,
  DesktopNav,
  DrawerLogoSlot,
  HeaderBar,
  HeaderContainer,
  HeaderToolbar,
  MenuHeader,
  NavDrawer,
  NavItem,
  Spacer,
  UnreadBadge,
} from './styled';

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, firstName, lastName, isAuthenticated, loading, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const unreadCount = useUnreadCount(isAuthenticated && !loading);

  const navLabel = (item: { label: string; href: string }) =>
    item.href === '/messages' && unreadCount > 0 ? (
      <UnreadBadge badgeContent={unreadCount} max={99} color="primary">
        {item.label}
      </UnreadBadge>
    ) : (
      item.label
    );

  const isActive = (href: string) => {
    if (href === '/jobs') return pathname.startsWith('/jobs') && pathname !== '/jobs/new';
    if (href === '/messages') return pathname.startsWith('/messages');
    return pathname === href;
  };

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleCloseMenu();
    await logout();
  };

  const navItems = [
    { label: 'Jobs', href: '/jobs' },
  ];

  if (isAuthenticated && !loading) {
    if (role === 'DOCTOR') {
      navItems.push({ label: 'Saved', href: '/saved' });
      navItems.push({ label: 'My applications', href: '/applications' });
    } else if (role === 'EMPLOYER') {
      navItems.push({ label: 'Dashboard', href: '/dashboard' });
      navItems.push({ label: 'Post a job', href: '/jobs/new' });
    }
    navItems.push({ label: 'Messages', href: '/messages' });
  }

  const getInitials = () => {
    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    }
    if (user?.email) {
      return user.email.slice(0, 2).toUpperCase();
    }
    return 'U';
  };

  return (
    <HeaderBar position="sticky" elevation={0}>
      <HeaderContainer maxWidth="xl" disableGutters>
        <HeaderToolbar disableGutters>
          <BurgerButton aria-label="Open navigation menu" onClick={() => setDrawerOpen(true)}>
            <MenuRoundedIcon />
          </BurgerButton>
          <Logo size={26} />

          <DesktopNav component="nav">
            {navItems.map((n) => {
              const active = isActive(n.href);
              return (
                <NavItem
                  key={n.href}
                  href={n.href}
                  aria-current={active ? 'page' : undefined}
                  active={active}
                >
                  {navLabel(n)}
                </NavItem>
              );
            })}
          </DesktopNav>

          <Spacer />

          {!loading && (
            <>
              {isAuthenticated ? (
                <AccountBlock>
                  <AccountName variant="body2" fontWeight={600} color="text.secondary">
                    {firstName ? `${firstName} ${lastName}` : user?.email}
                  </AccountName>
                  <AvatarButton
                    onClick={handleOpenMenu}
                    aria-label="Account menu"
                    aria-haspopup="true"
                  >
                    <AccountAvatar>{getInitials()}</AccountAvatar>
                  </AvatarButton>
                  <AccountMenu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleCloseMenu}
                    onClick={handleCloseMenu}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    PaperProps={{ elevation: 3 }}
                  >
                    <MenuHeader>
                      <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                        {firstName ? `${firstName} ${lastName}` : 'User'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {role === 'DOCTOR' ? 'Doctor' : 'Employer'}
                      </Typography>
                    </MenuHeader>

                    <AccountMenuItem onClick={() => router.push('/profile')}>
                      <PersonOutlineRoundedIcon />
                      Profile
                    </AccountMenuItem>

                    {role === 'EMPLOYER' && (
                      <AccountMenuItem onClick={() => router.push('/dashboard')}>
                        <DashboardRoundedIcon />
                        Dashboard
                      </AccountMenuItem>
                    )}

                    {role === 'DOCTOR' && (
                      <AccountMenuItem onClick={() => router.push('/applications')}>
                        <DashboardRoundedIcon />
                        My applications
                      </AccountMenuItem>
                    )}

                    <AccountMenuItem danger onClick={handleLogout}>
                      <ExitToAppRoundedIcon />
                      Log out
                    </AccountMenuItem>
                  </AccountMenu>
                </AccountBlock>
              ) : (
                <Stack direction="row" spacing={{ xs: 1, sm: 1.5 }} alignItems="center">
                  {/* On phones the drawer carries "Sign in" — one CTA is all that fits. */}
                  <AuthButton hideOnXs component={Link} href="/login" variant="outlined">
                    Sign in
                  </AuthButton>
                  <AuthButton component={Link} href="/register" variant="contained">
                    Sign up
                  </AuthButton>
                </Stack>
              )}
            </>
          )}
        </HeaderToolbar>
      </HeaderContainer>

      <NavDrawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <DrawerLogoSlot>
          <Logo size={24} />
        </DrawerLogoSlot>
        <List component="nav">
          {navItems.map((n) => (
            <ListItemButton
              key={n.href}
              component={Link}
              href={n.href}
              selected={isActive(n.href)}
              onClick={() => setDrawerOpen(false)}
            >
              <ListItemText
                primary={navLabel(n)}
                primaryTypographyProps={{ fontWeight: 650 }}
              />
            </ListItemButton>
          ))}
          {isAuthenticated && !loading && (
            <ListItemButton
              component={Link}
              href="/profile"
              selected={pathname === '/profile'}
              onClick={() => setDrawerOpen(false)}
            >
              <ListItemText primary="Profile" primaryTypographyProps={{ fontWeight: 650 }} />
            </ListItemButton>
          )}
          {!isAuthenticated && !loading && (
            <>
              <ListItemButton
                component={Link}
                href="/login"
                selected={pathname === '/login'}
                onClick={() => setDrawerOpen(false)}
              >
                <ListItemText primary="Sign in" primaryTypographyProps={{ fontWeight: 650 }} />
              </ListItemButton>
              <ListItemButton
                component={Link}
                href="/register"
                selected={pathname === '/register'}
                onClick={() => setDrawerOpen(false)}
              >
                <ListItemText primary="Sign up" primaryTypographyProps={{ fontWeight: 650 }} />
              </ListItemButton>
            </>
          )}
        </List>
      </NavDrawer>
    </HeaderBar>
  );
}
