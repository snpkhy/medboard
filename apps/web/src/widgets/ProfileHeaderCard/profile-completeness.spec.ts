import type { Certificate, User } from '../../lib/api/users';

import { getProfileCompleteness } from './profile-completeness';

const certificate: Certificate = {
  id: 'cert-1',
  title: 'Board Certification',
  fileName: 'cert.pdf',
  mimeType: 'application/pdf',
  verified: false,
  fileUrl: 'https://example.com/cert.pdf',
  createdAt: '2024-01-01T00:00:00.000Z',
};

function makeDoctor(profile: Partial<NonNullable<User['doctorProfile']>> = {}): User {
  return {
    id: 'user-1',
    role: 'DOCTOR',
    firstName: 'Jane',
    lastName: 'Doe',
    doctorProfile: { id: 'dp-1', ...profile },
  };
}

function makeEmployer(profile: Partial<NonNullable<User['employerProfile']>> = {}): User {
  return {
    id: 'user-2',
    role: 'EMPLOYER',
    firstName: 'John',
    lastName: 'Smith',
    employerProfile: { id: 'ep-1', ...profile },
  };
}

describe('getProfileCompleteness', () => {
  it('returns 0% for an empty doctor profile', () => {
    expect(getProfileCompleteness(makeDoctor())).toEqual({ filled: 0, total: 9, percent: 0 });
  });

  it('returns 100% for a fully filled doctor profile', () => {
    const user = makeDoctor({
      specialization: 'Cardiology',
      yearsOfExp: 5,
      bio: 'Experienced cardiologist.',
      city: 'Kyiv',
      country: 'Ukraine',
      licenseNumber: 'LIC-42',
      certificates: [certificate],
      employmentPreferences: ['FULL_TIME'],
      languages: ['Ukrainian'],
    });
    expect(getProfileCompleteness(user)).toEqual({ filled: 9, total: 9, percent: 100 });
  });

  it('counts partially filled doctor profiles and rounds the percent', () => {
    const user = makeDoctor({ specialization: 'Cardiology', yearsOfExp: 5, city: 'Kyiv' });
    expect(getProfileCompleteness(user)).toEqual({ filled: 3, total: 9, percent: 33 });
  });

  it('does not count yearsOfExp of 0 or whitespace-only strings', () => {
    const user = makeDoctor({ yearsOfExp: 0, bio: '   ', city: '' });
    expect(getProfileCompleteness(user).filled).toBe(0);
  });

  it('handles a doctor with no profile object at all', () => {
    const user: User = { id: 'user-3', role: 'DOCTOR' };
    expect(getProfileCompleteness(user)).toEqual({ filled: 0, total: 9, percent: 0 });
  });

  it('returns 0% for an empty employer profile', () => {
    expect(getProfileCompleteness(makeEmployer())).toEqual({ filled: 0, total: 5, percent: 0 });
  });

  it('returns 100% for a fully filled employer profile', () => {
    const user = makeEmployer({
      companyName: 'St. Mary Hospital',
      website: 'https://stmary.example.com',
      description: 'A regional hospital.',
      city: 'Lviv',
      country: 'Ukraine',
    });
    expect(getProfileCompleteness(user)).toEqual({ filled: 5, total: 5, percent: 100 });
  });

  it('counts partially filled employer profiles', () => {
    const user = makeEmployer({ companyName: 'St. Mary Hospital', city: 'Lviv' });
    expect(getProfileCompleteness(user)).toEqual({ filled: 2, total: 5, percent: 40 });
  });
});
