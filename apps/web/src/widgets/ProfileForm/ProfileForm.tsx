'use client';

import { type User } from '../../lib/api/users';

import { DoctorProfileForm } from './DoctorProfileForm';
import { EmployerProfileForm } from './EmployerProfileForm';

/** Role switch only — each role's form owns its own schema and sections. */
export default function ProfileForm({ user }: { user: User }) {
  if (user.role === 'DOCTOR') {
    return <DoctorProfileForm user={user} />;
  }

  return <EmployerProfileForm user={user} />;
}
