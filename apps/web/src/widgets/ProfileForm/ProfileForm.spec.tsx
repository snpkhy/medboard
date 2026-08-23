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

/**
 * The sticky save bar only appears once the form is dirty — a pristine profile has
 * nothing to submit. Toggling a preference pill is the cheapest real change that
 * none of the payload assertions below depend on.
 */
async function dirtyAndSave(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Locum' }));
  await user.click(screen.getByRole('button', { name: /save profile/i }));
}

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
    expect(screen.getByLabelText(/Specialization/)).toHaveTextContent('Space Medicine');

    // ...and stays selectable alongside the canonical dictionary.
    await user.click(screen.getByLabelText(/Specialization/));
    const listbox = await screen.findByRole('listbox');
    expect(listbox).toHaveTextContent('Space Medicine');
    expect(listbox).toHaveTextContent('Cardiology');
    expect(listbox).toHaveTextContent('Registered Nurse');
  });

  it('submits the profile, shows success and does not redirect', async () => {
    updateDoctorProfile.mockResolvedValueOnce({ id: 'dp-1' });
    const user = userEvent.setup();
    render(<ProfileForm user={makeDoctor()} />);

    await dirtyAndSave(user);

    await waitFor(() =>
      expect(updateDoctorProfile).toHaveBeenCalledWith(
        expect.objectContaining({
          specialization: 'Cardiology',
          yearsOfExp: 5,
          licenseNumber: 'LIC-9',
          city: 'Kyiv',
          country: 'Ukraine',
          bio: 'Experienced cardiologist.',
        }),
      ),
    );
    expect(await screen.findByText('Profile updated successfully!')).toBeInTheDocument();
    expect(refresh).toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('shows an error message when the mutation fails', async () => {
    updateDoctorProfile.mockRejectedValueOnce(new Error('boom'));
    const user = userEvent.setup();
    render(<ProfileForm user={makeDoctor()} />);

    await dirtyAndSave(user);

    expect(await screen.findByText('boom')).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it('prevents entering negative numbers for years of experience', async () => {
    render(<ProfileForm user={makeDoctor()} />);
    const expInput = screen.getByLabelText('Years of experience') as HTMLInputElement;

    expect(expInput).toHaveAttribute('min', '0');

    await userEvent.clear(expInput);
    await userEvent.type(expInput, '-5');

    // The minus key is blocked by onKeyDown, so only '5' reaches the input.
    expect(expInput.value).toBe('5');
  });

  it('pre-selects the stored job-search preferences', () => {
    render(
      <ProfileForm
        user={makeDoctor({
          employmentPreferences: ['LOCUM'],
          shiftPreferences: ['NIGHT'],
          openToRemote: true,
        })}
      />,
    );

    expect(screen.getByRole('button', { name: 'Locum', pressed: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Night', pressed: true })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Open to remote/, pressed: true }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Open to relocation/, pressed: false }),
    ).toBeInTheDocument();
  });

  it('submits toggled preferences and the availability date', async () => {
    updateDoctorProfile.mockResolvedValueOnce({ id: 'dp-1' });
    const user = userEvent.setup();
    render(<ProfileForm user={makeDoctor()} />);

    await user.click(screen.getByRole('button', { name: 'Part-time' }));
    await user.click(screen.getByRole('button', { name: 'Weekend' }));
    await user.click(screen.getByRole('button', { name: /Open to relocation/ }));
    await user.type(screen.getByLabelText('Available from'), '2026-09-01');
    await user.click(screen.getByRole('button', { name: /save profile/i }));

    await waitFor(() =>
      expect(updateDoctorProfile).toHaveBeenCalledWith(
        expect.objectContaining({
          employmentPreferences: ['PART_TIME'],
          shiftPreferences: ['WEEKEND'],
          openToRelocation: true,
          availableFrom: '2026-09-01',
        }),
      ),
    );
  });

  it('sends null instead of an empty string when no availability date is set', async () => {
    updateDoctorProfile.mockResolvedValueOnce({ id: 'dp-1' });
    const user = userEvent.setup();
    render(<ProfileForm user={makeDoctor()} />);

    await dirtyAndSave(user);

    await waitFor(() =>
      expect(updateDoctorProfile).toHaveBeenCalledWith(
        expect.objectContaining({ availableFrom: null }),
      ),
    );
  });

  it('rejects a desired salary range whose upper bound is lower', async () => {
    const user = userEvent.setup();
    render(<ProfileForm user={makeDoctor()} />);

    await user.type(screen.getByLabelText('From'), '120000');
    await user.type(screen.getByLabelText('To'), '90000');
    await user.click(screen.getByRole('button', { name: /save profile/i }));

    expect(
      await screen.findByText('The upper bound must be greater than the lower one.'),
    ).toBeInTheDocument();
    expect(updateDoctorProfile).not.toHaveBeenCalled();
  });

  it('hides the whole save bar until something changes', async () => {
    const user = userEvent.setup();
    render(<ProfileForm user={makeDoctor()} />);

    expect(screen.queryByRole('button', { name: /save profile/i })).not.toBeInTheDocument();
    expect(screen.queryByText('You have unsaved changes')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Part-time' }));

    expect(screen.getByRole('button', { name: /save profile/i })).toBeInTheDocument();
  });

  it('surfaces a discard action only once the form is edited', async () => {
    const user = userEvent.setup();
    render(<ProfileForm user={makeDoctor()} />);

    expect(screen.queryByRole('button', { name: 'Discard' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Part-time' }));

    expect(screen.getByText('You have unsaved changes')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Discard' }));

    expect(screen.getByRole('button', { name: 'Part-time', pressed: false })).toBeInTheDocument();
    expect(screen.queryByText('You have unsaved changes')).not.toBeInTheDocument();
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

    await user.type(screen.getByLabelText(/Description/), ' Updated.');
    await user.click(screen.getByRole('button', { name: /save profile/i }));

    await waitFor(() =>
      expect(updateEmployerProfile).toHaveBeenCalledWith({
        companyName: 'St. Mary Hospital',
        website: 'https://stmary.example.com',
        description: 'A regional hospital. Updated.',
        city: 'Lviv',
        country: 'Ukraine',
      }),
    );
    expect(await screen.findByText('Profile updated successfully!')).toBeInTheDocument();
    expect(refresh).toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('validates the required company name before submitting', async () => {
    const user = userEvent.setup();
    render(<ProfileForm user={makeEmployer({ companyName: '' })} />);

    // Dirty a different field so the bar appears while the required one stays empty.
    await user.type(screen.getByLabelText(/Description/), 'x');
    await user.click(screen.getByRole('button', { name: /save profile/i }));

    expect(await screen.findByText('Company name is required')).toBeInTheDocument();
    expect(updateEmployerProfile).not.toHaveBeenCalled();
  });

  it('renders each section as its own headed card with a hint', () => {
    render(<ProfileForm user={makeEmployer()} />);

    // Headings, not just uppercase captions — the employer form gets the same
    // sectioned treatment as the doctor one.
    expect(screen.getByRole('heading', { name: 'Company' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Location' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(
      screen.getByText('How candidates recognise your organisation on job postings.'),
    ).toBeInTheDocument();
  });

  it('surfaces a discard action only once the form is edited', async () => {
    const user = userEvent.setup();
    render(<ProfileForm user={makeEmployer()} />);

    expect(screen.queryByRole('button', { name: 'Discard' })).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Company name/));
    await user.type(screen.getByLabelText(/Company name/), 'New Clinic');
    expect(screen.getByText('You have unsaved changes')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Discard' }));

    expect(screen.getByLabelText(/Company name/)).toHaveValue('St. Mary Hospital');
    expect(screen.queryByText('You have unsaved changes')).not.toBeInTheDocument();
  });

  it('rejects a malformed website URL', async () => {
    const user = userEvent.setup();
    render(<ProfileForm user={makeEmployer()} />);

    await user.clear(screen.getByLabelText(/Website/));
    await user.type(screen.getByLabelText(/Website/), 'not-a-url');
    await user.click(screen.getByRole('button', { name: /save profile/i }));

    expect(await screen.findByText('Invalid URL')).toBeInTheDocument();
    expect(updateEmployerProfile).not.toHaveBeenCalled();
  });
});
