'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Container,
  IconButton,
  Toolbar,
  Typography,
  Menu,
  MenuItem,
  Button,
} from '@mui/material';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';

import { Logo } from '../ui/Logo';
import { createClient } from '../../lib/supabase/client';
import { getMe, type User } from '../../lib/api/users';

const NAV_ITEMS = [
  { key: 'jobs', label: 'Find jobs', href: '/jobs' },
  { key: 'saved', label: 'Saved', href: '#' },
  { key: 'messages', label: 'Messages', href: '/messages' },
];

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const supabase = createClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await getMe();
      setUser(userData);
    } catch (error) {
      // Only treat 401/unauthorized as "not logged in"
      // Other errors (network, 500, etc.) are transient - don't log out user
      const isAuthError = error instanceof Error && (
        error.message.includes('401') ||
        error.message.includes('Unauthorized') ||
        error.message.includes('JWT')
      );
      if (isAuthError) {
        setUser(null);
      }
      // For transient errors, keep current user state (if any)
    } finally {
      setLoading(false);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
    handleMenuClose();
  };

  const handleProfile = () => {
    router.push('/profile');
    handleMenuClose();
  };

  const handleMessages = () => {
    router.push('/messages');
    handleMenuClose();
  };

  const handleMyJobs = () => {
    router.push('/dashboard');
    handleMenuClose();
  };

  const handleMyApplications = () => {
    router.push('/applications');
    handleMenuClose();
  };

  const isActive = (key: string) =>
    key === 'jobs' || key === 'messages' ? pathname.startsWith(`/${key}`) : pathname === key;

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        height: 70,
        background: 'rgba(255,255,255,0.82)',
        backdropFilter: 'saturate(1.4) blur(12px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
      }}
    >
      <Container maxWidth="xl" disableGutters sx={{ px: { xs: 2, md: 3.5 } }}>
        <Toolbar
          disableGutters
          sx={{ height: 70, gap: { xs: 2, md: 3.25 } }}
        >
          <Logo size={26} />

          {/* Desktop nav */}
          <Box
            component="nav"
            sx={{
              display: { xs: 'none', md: 'flex' },
              gap: 0.5,
              ml: 2,
            }}
          >
            {NAV_ITEMS.map((n) => (
              <Box
                key={n.key}
                component={Link}
                href={n.href}
                sx={{
                  px: 1.75,
                  py: 1.1,
                  borderRadius: 999,
                  fontSize: '0.9375rem',
                  fontWeight: 600,
                  color: isActive(n.key) ? 'primary.dark' : 'text.secondary',
                  bgcolor: isActive(n.key) ? '#EDF2F9' : 'transparent',
                  textDecoration: 'none',
                  transition: 'all 0.14s',
                  '&:hover': {
                    bgcolor: isActive(n.key) ? '#EDF2F9' : '#F6F8FB',
                    color: isActive(n.key) ? 'primary.dark' : 'text.primary',
                  },
                }}
              >
                {n.label}
              </Box>
            ))}
          </Box>

          <Box sx={{ flex: 1 }} />

          {/* Role switch */}
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              bgcolor: '#F6F8FB',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 999,
              p: '3px',
            }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.6,
                py: 0.9,
                borderRadius: 999,
                bgcolor: '#fff',
                color: 'primary.dark',
                boxShadow: '0 1px 2px rgba(30,50,80,0.06)',
                fontSize: '0.8125rem',
                fontWeight: 650,
                cursor: 'pointer',
              }}
            >
              <PersonOutlineRoundedIcon sx={{ fontSize: 16 }} />
              Professional
            </Box>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.6,
                py: 0.9,
                borderRadius: 999,
                color: '#8896A6',
                fontSize: '0.8125rem',
                fontWeight: 650,
                cursor: 'pointer',
                transition: 'all 0.14s',
                '&:hover': { color: 'text.secondary' },
              }}
            >
              <BusinessRoundedIcon sx={{ fontSize: 16 }} />
              Clinic
            </Box>
          </Box>

          {/* Notification */}
          <IconButton
            sx={{
              width: 42,
              height: 42,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: '#fff',
              color: 'text.secondary',
              '&:hover': { borderColor: '#A0AEC0', color: 'text.primary' },
            }}
          >
            <Badge variant="dot" color="error" overlap="circular">
              <NotificationsNoneRoundedIcon sx={{ fontSize: 20 }} />
            </Badge>
          </IconButton>

          {/* Avatar with dropdown */}
          {!loading && user ? (
            <>
              <Avatar
                onClick={handleMenuOpen}
                sx={{
                  width: 38,
                  height: 38,
                  bgcolor: '#EDF2F9',
                  color: '#1D3461',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                  border: '2px solid #fff',
                  boxShadow: '0 0 0 1.5px #E2E8F0',
                }}
              >
                {`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || 'U'}
              </Avatar>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              >
                <MenuItem onClick={handleProfile}>Профіль</MenuItem>
                <MenuItem onClick={handleMessages}>Повідомлення</MenuItem>
                {user.role === 'EMPLOYER' && (
                  <MenuItem onClick={handleMyJobs}>Мої вакансії</MenuItem>
                )}
                {user.role === 'DOCTOR' && (
                  <MenuItem onClick={handleMyApplications}>Мої відгуки</MenuItem>
                )}
                <MenuItem onClick={handleLogout} sx={{ color: '#d32f2f' }}>
                  Logout
                </MenuItem>
              </Menu>
            </>
          ) : (
            !loading && (
              <Button
                variant="contained"
                onClick={() => router.push('/login')}
                sx={{
                  bgcolor: '#1976d2',
                  '&:hover': { bgcolor: '#1565c0' },
                }}
              >
                Login
              </Button>
            )
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
