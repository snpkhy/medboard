'use client';

import { CircularProgress } from '@mui/material';
import { useRouter, usePathname } from 'next/navigation';
import React, { useEffect } from 'react';

import { useAuth } from '../../application/auth/useAuth';

import { LoadingRoot } from './styled';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRole: 'EMPLOYER' | 'DOCTOR';
}

export function RoleGuard({ children, allowedRole }: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { role, isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push(`/login?next=${encodeURIComponent(pathname)}`);
      } else if (role !== allowedRole) {
        router.push('/jobs');
      }
    }
  }, [isAuthenticated, role, loading, allowedRole, router, pathname]);

  if (loading) {
    return (
      <LoadingRoot>
        <CircularProgress color="primary" />
      </LoadingRoot>
    );
  }

  if (!isAuthenticated || role !== allowedRole) {
    return null;
  }

  return <>{children}</>;
}
