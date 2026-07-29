import type { User } from '../../lib/api/users';

export interface ProfileCompleteness {
  filled: number;
  total: number;
  percent: number;
}

function isFilled(value: string | null | undefined): boolean {
  return !!value && value.trim().length > 0;
}

/** Client-side completeness meter: a field counts when non-empty after trim. */
export function getProfileCompleteness(user: User): ProfileCompleteness {
  const checks: boolean[] =
    user.role === 'DOCTOR'
      ? [
          isFilled(user.doctorProfile?.specialization),
          (user.doctorProfile?.yearsOfExp ?? 0) > 0,
          isFilled(user.doctorProfile?.bio),
          isFilled(user.doctorProfile?.city),
          isFilled(user.doctorProfile?.country),
          isFilled(user.doctorProfile?.licenseNumber),
          (user.doctorProfile?.certificates?.length ?? 0) > 0,
          // Stated job-search preferences: employers match on these, so an
          // otherwise complete profile without them is not actually done.
          (user.doctorProfile?.employmentPreferences?.length ?? 0) > 0,
          (user.doctorProfile?.languages?.length ?? 0) > 0,
        ]
      : [
          isFilled(user.employerProfile?.companyName),
          isFilled(user.employerProfile?.website),
          isFilled(user.employerProfile?.description),
          isFilled(user.employerProfile?.city),
          isFilled(user.employerProfile?.country),
        ];

  const filled = checks.filter(Boolean).length;
  const total = checks.length;
  return { filled, total, percent: Math.round((filled / total) * 100) };
}
