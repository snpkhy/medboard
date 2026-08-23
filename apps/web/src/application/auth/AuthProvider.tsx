'use client';

import { type User as SupabaseUser } from '@supabase/supabase-js';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { fetchAuthUser } from '../../lib/api/users';
import { createClient } from '../../lib/supabase/client';

export type Role = 'DOCTOR' | 'EMPLOYER' | 'ADMIN' | null;

export interface AuthState {
  user: SupabaseUser | null;
  /**
   * Comes from the API, which reads its own `users` table — the same source the
   * GraphQL role guards use. Supabase `user_metadata` is writable by the client
   * (`supabase.auth.updateUser`), so gating navigation on it let a user reach a
   * page the API then refused with a bare 403.
   */
  role: Role;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  updateAvatarUrl: (url: string | null) => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function useAuthContext(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

/**
 * Single owner of client-side auth state. Mounted once at the root: the jobs list
 * alone renders a SaveJobButton per card, and each used to open its own Supabase
 * subscription — this collapses all of that into one session read and one role
 * request that every consumer shares.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [role, setRole] = useState<Role>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    // Guards against a resolved request for a session that is no longer current
    // (fast logout, or a token refresh landing mid-flight).
    let generation = 0;
    let active = true;

    const applySession = async (session: { user: SupabaseUser } | null) => {
      const current = ++generation;

      if (!session?.user) {
        if (!active) return;
        setUser(null);
        setRole(null);
        setFirstName('');
        setLastName('');
        setAvatarUrl(null);
        setLoading(false);
        return;
      }

      setUser(session.user);
      // Names are cosmetic, so the cheap metadata copy is fine as a first paint;
      // the API response below replaces them.
      const meta = session.user.user_metadata ?? {};
      setFirstName(typeof meta.firstName === 'string' ? meta.firstName : '');
      setLastName(typeof meta.lastName === 'string' ? meta.lastName : '');

      try {
        const me = await fetchAuthUser();
        if (!active || current !== generation) return;
        setRole(me.role);
        if (me.firstName) setFirstName(me.firstName);
        if (me.lastName) setLastName(me.lastName);
        if (me.avatarUrl) setAvatarUrl(me.avatarUrl);
      } catch {
        // Role stays null, so role-gated routes bounce instead of rendering a
        // page whose data the API would refuse anyway.
        if (!active || current !== generation) return;
        setRole(null);
      } finally {
        if (active && current === generation) setLoading(false);
      }
    };

    void supabase.auth
      .getSession()
      .then(({ data }) => applySession(data.session))
      .catch(() => {
        if (active) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const logout = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = '/';
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      role,
      firstName,
      lastName,
      avatarUrl,
      loading,
      isAuthenticated: !!user,
      logout,
      updateAvatarUrl: setAvatarUrl,
    }),
    [user, role, firstName, lastName, avatarUrl, loading, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
