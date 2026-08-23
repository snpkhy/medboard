import { render as rtlRender, screen } from '@testing-library/react';
import type { ReactElement } from 'react';

import { I18nProvider } from '../../i18n/I18nProvider';
import type { User } from '../../lib/api/users';

import { ProfileHeaderCard } from './ProfileHeaderCard';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: jest.fn() }),
}));

jest.mock('../../application/auth/useAuth', () => ({
  useAuth: () => ({ updateAvatarUrl: jest.fn() }),
}));

// The completeness meter is a client component that reads its copy from the
// dictionary, so every render needs the provider in scope.
const render = (ui: ReactElement) => rtlRender(ui, { wrapper: I18nProvider });

function makeDoctor(overrides: Partial<User> = {}): User {
  return {
    id: 'user-1',
    email: 'jane.doe@example.com',
    role: 'DOCTOR',
    firstName: 'Jane',
    lastName: 'Doe',
    doctorProfile: {
      id: 'dp-1',
      specialization: 'Cardiology',
      yearsOfExp: 5,
      city: 'Kyiv',
      country: 'Ukraine',
    },
    ...overrides,
  };
}

describe('ProfileHeaderCard', () => {
  it('renders the full name, initials, email and role chip for a doctor', () => {
    render(<ProfileHeaderCard user={makeDoctor()} />);
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('JD')).toBeInTheDocument();
    expect(screen.getByText('jane.doe@example.com')).toBeInTheDocument();
    expect(screen.getByText('Doctor')).toBeInTheDocument();
  });

  it('shows specialization and location for a doctor when filled', () => {
    render(<ProfileHeaderCard user={makeDoctor()} />);
    expect(screen.getByText('Cardiology')).toBeInTheDocument();
    expect(screen.getByText('Kyiv, Ukraine')).toBeInTheDocument();
  });

  it('shows the completeness percent and remaining items hint', () => {
    // specialization + yearsOfExp + city + country = 4 of 9 -> 44%
    render(<ProfileHeaderCard user={makeDoctor()} />);
    expect(screen.getByText('44%')).toBeInTheDocument();
    expect(screen.getByText(/5 items left/)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '44');
  });

  it('hides the remaining-items hint at 100%', () => {
    const user = makeDoctor({
      doctorProfile: {
        id: 'dp-1',
        specialization: 'Cardiology',
        yearsOfExp: 5,
        bio: 'Bio',
        city: 'Kyiv',
        country: 'Ukraine',
        licenseNumber: 'LIC-1',
        employmentPreferences: ['FULL_TIME'],
        languages: ['Ukrainian'],
        certificates: [
          {
            id: 'c1',
            title: 'Cert',
            fileName: 'c.pdf',
            mimeType: 'application/pdf',
            verified: true,
            fileUrl: 'https://example.com/c.pdf',
            createdAt: '2024-01-01T00:00:00.000Z',
          },
        ],
      },
    });
    render(<ProfileHeaderCard user={user} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.queryByText(/left to complete/)).not.toBeInTheDocument();
  });

  it('renders an Employer chip and falls back to email initials without a name', () => {
    const user: User = {
      id: 'user-2',
      email: 'hr@stmary.example.com',
      role: 'EMPLOYER',
      employerProfile: { id: 'ep-1', companyName: 'St. Mary Hospital' },
    };
    render(<ProfileHeaderCard user={user} />);
    expect(screen.getByText('Employer')).toBeInTheDocument();
    expect(screen.getByText('HR')).toBeInTheDocument();
  });
});
