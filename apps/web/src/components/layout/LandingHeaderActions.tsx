'use client';

import { Avatar, Box, Button } from '@mui/material';
import Link from 'next/link';

import { homePathForRole } from '../../application/auth/navigation';
import { useAuth } from '../../application/auth/useAuth';

export function LandingHeaderActions() {
  const { isAuthenticated, loading, role, firstName, lastName, user } = useAuth();

  // Reserve width while auth resolves so the header doesn't jump.
  if (loading) {
    return <Box sx={{ width: 168, height: 36 }} />;
  }

  if (isAuthenticated) {
    const appHome = homePathForRole(role);
    const initials =
      firstName && lastName
        ? `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
        : (user?.email?.slice(0, 2) ?? 'U').toUpperCase();

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Button
          component={Link}
          href={appHome}
          variant="contained"
          size="small"
          sx={{ display: { xs: 'none', sm: 'inline-flex' }, whiteSpace: 'nowrap' }}
        >
          Go to app
        </Button>
        <Box component={Link} href="/profile" aria-label="Your profile" sx={{ display: 'flex', textDecoration: 'none' }}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: 'primary.light',
              color: 'primary.contrastText',
              fontWeight: 750,
              fontSize: 13,
              border: '2px solid #fff',
              boxShadow: '0 0 0 1.5px #E2E8F0',
            }}
          >
            {initials}
          </Avatar>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <Button
        component={Link}
        href="/login"
        variant="outlined"
        size="small"
        sx={{
          borderColor: '#E2E8F0',
          color: 'text.primary',
          whiteSpace: 'nowrap',
          '&:hover': { borderColor: '#A0AEC0', bgcolor: '#F6F8FB' },
        }}
      >
        Sign in
      </Button>
      <Button
        component={Link}
        href="/register"
        variant="contained"
        size="small"
        sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
      >
        Get started
      </Button>
    </Box>
  );
}
