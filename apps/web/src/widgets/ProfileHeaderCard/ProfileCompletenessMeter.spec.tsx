import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ProfileDraftProvider } from '../../application/profile/ProfileDraftProvider';
import { I18nProvider } from '../../i18n/I18nProvider';
import type { User } from '../../lib/api/users';
import ProfileForm from '../ProfileForm/ProfileForm';

import { ProfileCompletenessMeter } from './ProfileCompletenessMeter';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: jest.fn(), push: jest.fn() }),
}));
jest.mock('../../lib/api/users', () => ({
  updateDoctorProfile: jest.fn(),
  updateEmployerProfile: jest.fn(),
}));

/** Saved profile with 4 of 9 items filled -> 44%. */
function makeDoctor(): User {
  return {
    id: 'user-1',
    email: 'jane@example.com',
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
  };
}

describe('ProfileCompletenessMeter', () => {
  it('falls back to saved data when no form is publishing a draft', () => {
    render(
      <I18nProvider>
        <ProfileCompletenessMeter user={makeDoctor()} />
      </I18nProvider>,
    );

    expect(screen.getByText('44%')).toBeInTheDocument();
  });

  it('reacts to unsaved edits instead of waiting for a save', async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider>
        <ProfileDraftProvider>
          <ProfileCompletenessMeter user={makeDoctor()} />
          <ProfileForm user={makeDoctor()} />
        </ProfileDraftProvider>
      </I18nProvider>,
    );

    expect(screen.getByText('44%')).toBeInTheDocument();

    // Stating an employment preference is one of the nine tracked items.
    await user.click(screen.getByRole('button', { name: 'Locum' }));

    // 5 of 9 -> 56%, with no save and no router refresh involved.
    expect(await screen.findByText('56%')).toBeInTheDocument();
  });

  it('localizes its caption and remaining-items hint', () => {
    render(
      <I18nProvider>
        <ProfileCompletenessMeter user={makeDoctor()} />
      </I18nProvider>,
    );

    // Previously hardcoded English while the rest of the page was translated.
    expect(screen.getByText('Profile completeness')).toBeInTheDocument();
    expect(screen.getByText(/5 items left/)).toBeInTheDocument();
  });
});
