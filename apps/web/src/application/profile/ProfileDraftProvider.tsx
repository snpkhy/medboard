'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';

import type { DoctorProfile, EmployerProfile } from '../../lib/api/users';

export type ProfileDraft = Partial<DoctorProfile> & Partial<EmployerProfile>;

interface ProfileDraftValue {
  /** Current, unsaved form values. `null` until the form reports anything. */
  draft: ProfileDraft | null;
  setDraft: (draft: ProfileDraft) => void;
}

const ProfileDraftContext = createContext<ProfileDraftValue | null>(null);

/**
 * Bridges the profile form and the completeness meter above it.
 *
 * The meter lives in the header card, rendered by a server component from saved
 * data, so on its own it only moves after a save and a refresh. The form
 * publishes its live values here instead, letting the meter respond as fields
 * are filled — which is the only reason a completeness bar is worth having.
 */
export function ProfileDraftProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const value = useMemo<ProfileDraftValue>(() => ({ draft, setDraft }), [draft]);

  return <ProfileDraftContext.Provider value={value}>{children}</ProfileDraftContext.Provider>;
}

/**
 * Returns `null` outside a provider rather than throwing: the header card is
 * also rendered on pages that have no form to track.
 */
export function useProfileDraft(): ProfileDraftValue | null {
  return useContext(ProfileDraftContext);
}
