import { render as rtlRender, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { I18nProvider } from '../../i18n/I18nProvider';
import type { User } from '../../lib/api/users';

import ProfileForm from './ProfileForm';

// The form now reads its labels from the i18n dictionary, so every render needs
// the provider in scope. The default locale is English, so the assertions below
// still match the source strings.
const render = (ui: ReactElement) => rtlRender(ui, { wrapper: I18nProvider });

const refresh = jest.fn();
const push = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh, push }),
}));

// The real module pulls in the GraphQL client (Supabase env) — irrelevant here.
jest.mock('../../lib/api/users', () => ({
  updateDoctorProfile: jest.fn(),
  updateEmployerProfile: jest.fn(),
}));

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { updateDoctorProfile, updateEmployerProfile } = require('../../lib/api/users') as {
  updateDoctorProfile: jest.Mock;
  updateEmployerProfile: jest.Mock;
};

function makeDoctor(profile: Partial<NonNullable<User['doctorProfile']>> = {}): User {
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
      licenseNumber: 'LIC-9',
      city: 'Kyiv',
      country: 'Ukraine',
      bio: 'Experienced cardiologist.',
      ...profile,
    },
  };
}

function makeEmployer(profile: Partial<NonNullable<User['employerProfile']>> = {}): User {
  return {
    id: 'user-2',
    email: 'hr@stmary.example.com',
    role: 'EMPLOYER',
    firstName: 'John',
    lastName: 'Smith',
    employerProfile: {
      id: 'ep-1',
      companyName: 'St. Mary Hospital',
      website: 'https://stmary.example.com',
      description: 'A regional hospital.',
      city: 'Lviv',
      country: 'Ukraine',
      ...profile,
    },
  };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('DoctorProfileForm', () => {
  it('renders the labeled sections and the license number field', () => {
    render(<ProfileForm user={makeDoctor()} />);
    expect(screen.getByText('Professional')).toBeInTheDocument();
    expect(screen.getByText('Location')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
    expect(screen.getByLabelText('License number')).toHaveValue('LIC-9');
  });

  it('offers canonical specializations plus the stored off-list value', async () => {
    const user = userEvent.setup();
    render(<ProfileForm user={makeDoctor({ specialization: 'Space Medicine' })} />);

    // Stored legacy value is shown as the current selection...
    expect(screen.getByRole('combobox')).toHaveTextContent('Space Medicine');

    // ...and stays selectable alongside the canonical dictionary.
    await user.click(screen.getByRole('combobox'));
    const listbox = await screen.findByRole('listbox');
    expect(listbox).toHaveTextContent('Space Medicine');
    expect(listbox).toHaveTextContent('Cardiology');
    expect(listbox).toHaveTextContent('Registered Nurse');
  });

  it('submits the profile, shows success and does not redirect', async () => {
    updateDoctorProfile.mockResolvedValueOnce({ id: 'dp-1' });
    const user = userEvent.setup();
    render(<ProfileForm user={makeDoctor()} />);

    await user.click(screen.getByRole('button', { name: /save profile/i }));

    await waitFor(() =>
      expect(updateDoctorProfile).toHaveBeenCalledWith({
        specialization: 'Cardiology',
        yearsOfExp: 5,
        licenseNumber: 'LIC-9',
        city: 'Kyiv',
        country: 'Ukraine',
        bio: 'Experienced cardiologist.',
      })
    );
    expect(await screen.findByText('Profile updated successfully!')).toBeInTheDocument();
    expect(refresh).toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('shows an error message when the mutation fails', async () => {
    updateDoctorProfile.mockRejectedValueOnce(new Error('boom'));
    const user = userEvent.setup();
    render(<ProfileForm user={makeDoctor()} />);

    await user.click(screen.getByRole('button', { name: /save profile/i }));

    expect(await screen.findByText('boom')).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});

describe('EmployerProfileForm', () => {
  it('renders the labeled sections', () => {
    render(<ProfileForm user={makeEmployer()} />);
    expect(screen.getByText('Company')).toBeInTheDocument();
    expect(screen.getByText('Location')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
    expect(screen.getByLabelText(/Company name/)).toHaveValue('St. Mary Hospital');
  });

  it('submits the profile, shows success and does not redirect', async () => {
    updateEmployerProfile.mockResolvedValueOnce({ id: 'ep-1' });
    const user = userEvent.setup();
    render(<ProfileForm user={makeEmployer()} />);

    await user.click(screen.getByRole('button', { name: /save profile/i }));

    await waitFor(() =>
      expect(updateEmployerProfile).toHaveBeenCalledWith({
        companyName: 'St. Mary Hospital',
        website: 'https://stmary.example.com',
        description: 'A regional hospital.',
        city: 'Lviv',
        country: 'Ukraine',
      })
    );
    expect(await screen.findByText('Profile updated successfully!')).toBeInTheDocument();
    expect(refresh).toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('validates the required company name before submitting', async () => {
    const user = userEvent.setup();
    render(<ProfileForm user={makeEmployer({ companyName: '' })} />);

    await user.click(screen.getByRole('button', { name: /save profile/i }));

    expect(await screen.findByText('Company name is required')).toBeInTheDocument();
    expect(updateEmployerProfile).not.toHaveBeenCalled();
  });
});
