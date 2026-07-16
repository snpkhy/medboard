'use client';

import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import ExitToAppRoundedIcon from '@mui/icons-material/ExitToAppRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  Stack,
} from '@mui/material';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState } from 'react';

import { useAuth } from '../../application/auth/useAuth';
import { useUnreadCount } from '../../application/chats/useUnreadCount';
import { Logo } from '../ui/Logo';

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, firstName, lastName, isAuthenticated, loading, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const unreadCount = useUnreadCount(isAuthenticated && !loading);

  const navLabel = (item: { label: string; href: string }) =>
    item.href === '/messages' && unreadCount > 0 ? (
      <Badge
        badgeContent={unreadCount}
        max={99}
        color="primary"
        sx={{ '& .MuiBadge-badge': { right: -14, top: '50%' } }}
      >
        {item.label}
      </Badge>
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
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        height: 70,
        background: 'rgba(255,255,255,0.85)',
        backdropFilter: 'saturate(1.4) blur(12px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Container maxWidth="xl" disableGutters sx={{ px: { xs: 2, md: 3.5 } }}>
        <Toolbar disableGutters sx={{ height: 70, gap: { xs: 1.25, md: 3.25 } }}>
          <IconButton
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: -0.5 }}
          >
            <MenuRoundedIcon />
          </IconButton>
          <Logo size={26} />

          <Box
            component="nav"
            sx={{
              display: { xs: 'none', md: 'flex' },
              gap: 0.5,
              ml: 2,
            }}
          >
            {navItems.map((n) => {
              const active = isActive(n.href);
              return (
                <Box
                  key={n.href}
                  component={Link}
                  href={n.href}
                  aria-current={active ? 'page' : undefined}
                  sx={{
                    px: 2,
                    py: 1,
                    borderRadius: 999,
                    fontSize: '0.9375rem',
                    fontWeight: 650,
                    color: active ? 'primary.dark' : 'text.secondary',
                    bgcolor: active ? '#EDF2F9' : 'transparent',
                    textDecoration: 'none',
                    transition: 'all 0.15s ease-in-out',
                    '&:hover': {
                      bgcolor: active ? '#EDF2F9' : '#F6F8FB',
                      color: active ? 'primary.dark' : 'text.primary',
                    },
                  }}
                >
                  {navLabel(n)}
                </Box>
              );
            })}
          </Box>

          <Box sx={{ flex: 1 }} />

          {!loading && (
            <>
              {isAuthenticated ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    color="text.secondary"
                    sx={{ display: { xs: 'none', sm: 'block' } }}
                  >
                    {firstName ? `${firstName} ${lastName}` : user?.email}
                  </Typography>
                  <IconButton
                    onClick={handleOpenMenu}
                    aria-label="Account menu"
                    aria-haspopup="true"
                    sx={{ p: 0 }}
                  >
                    <Avatar
                      sx={{
                        width: 38,
                        height: 38,
                        bgcolor: 'primary.light',
                        color: 'primary.contrastText',
                        fontWeight: 750,
                        fontSize: 13,
                        border: '2px solid #fff',
                        boxShadow: '0 0 0 1.5px #E2E8F0',
                      }}
                    >
                      {getInitials()}
                    </Avatar>
                  </IconButton>
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleCloseMenu}
                    onClick={handleCloseMenu}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    PaperProps={{
                      elevation: 3,
                      sx: {
                        mt: 1.5,
                        borderRadius: 3,
                        minWidth: 200,
                        border: '1px solid',
                        borderColor: 'divider',
                      },
                    }}
                  >
                    <Box sx={{ px: 2, py: 1.5 }}>
                      <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                        {firstName ? `${firstName} ${lastName}` : 'User'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {role === 'DOCTOR' ? 'Doctor' : 'Employer'}
                      </Typography>
                    </Box>

                    <MenuItem onClick={() => router.push('/profile')}>
                      <PersonOutlineRoundedIcon sx={{ mr: 1.5, fontSize: 20, color: 'text.secondary' }} />
                      Profile
                    </MenuItem>

                    {role === 'EMPLOYER' && (
                      <MenuItem onClick={() => router.push('/dashboard')}>
                        <DashboardRoundedIcon sx={{ mr: 1.5, fontSize: 20, color: 'text.secondary' }} />
                        Dashboard
                      </MenuItem>
                    )}

                    {role === 'DOCTOR' && (
                      <MenuItem onClick={() => router.push('/applications')}>
                        <DashboardRoundedIcon sx={{ mr: 1.5, fontSize: 20, color: 'text.secondary' }} />
                        My applications
                      </MenuItem>
                    )}

                    <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                      <ExitToAppRoundedIcon sx={{ mr: 1.5, fontSize: 20, color: 'error.main' }} />
                      Log out
                    </MenuItem>
                  </Menu>
                </Box>
              ) : (
                <Stack direction="row" spacing={{ xs: 1, sm: 1.5 }} alignItems="center">
                  {/* On phones the drawer carries "Sign in" — one CTA is all that fits. */}
                  <Button
                    component={Link}
                    href="/login"
                    variant="outlined"
                    sx={{
                      display: { xs: 'none', sm: 'inline-flex' },
                      borderRadius: 999,
                      px: { xs: 2, md: 3 },
                      py: 0.75,
                      fontWeight: 650,
                      fontSize: '0.875rem',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Sign in
                  </Button>
                  <Button
                    component={Link}
                    href="/register"
                    variant="contained"
                    sx={{
                      borderRadius: 999,
                      px: { xs: 2, md: 3 },
                      py: 0.75,
                      fontWeight: 650,
                      fontSize: '0.875rem',
                      whiteSpace: 'nowrap',
                      boxShadow: 'none',
                    }}
                  >
                    Sign up
                  </Button>
                </Stack>
              )}
            </>
          )}
        </Toolbar>
      </Container>

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 260, pt: 1 } }}
      >
        <Box sx={{ px: 2.5, py: 1.5 }}>
          <Logo size={24} />
        </Box>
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
      </Drawer>
    </AppBar>
  );
}
