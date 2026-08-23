import { type DoctorSummary } from '@medboard/shared-types';
import { render as rtlRender, screen } from '@testing-library/react';
import type { ReactElement } from 'react';


import { I18nProvider } from '../../i18n/I18nProvider';

import { DoctorCard } from './DoctorCard';

const render = (ui: ReactElement) => rtlRender(ui, { wrapper: I18nProvider });

function makeDoctor(overrides: Partial<DoctorSummary> = {}): DoctorSummary {
  return {
    userId: 'doc-1',
    firstName: 'Olena',
    lastName: 'Kovalenko',
    specialization: 'Cardiology',
    yearsOfExp: 7,
    bio: 'Experienced cardiologist.',
    city: 'Kyiv',
    country: 'Ukraine',
    openToRemote: false,
    openToRelocation: false,
    availableFrom: null,
    ...overrides,
  };
}

describe('DoctorCard', () => {
  it('renders doctor name, specialization, experience and location', () => {
    render(<DoctorCard doctor={makeDoctor()} />);

    expect(screen.getByText('Olena Kovalenko')).toBeInTheDocument();
    expect(screen.getByText('Cardiology')).toBeInTheDocument();
    expect(screen.getByText('7+ yrs exp.')).toBeInTheDocument();
    expect(screen.getByText('Kyiv, Ukraine')).toBeInTheDocument();
  });

  it('renders avatar with doctor initials', () => {
    render(<DoctorCard doctor={makeDoctor()} />);

    expect(screen.getByText('OK')).toBeInTheDocument();
  });

  it('renders bio preview when present', () => {
    render(<DoctorCard doctor={makeDoctor({ bio: 'Expert in clinical diagnostics' })} />);

    expect(screen.getByText('Expert in clinical diagnostics')).toBeInTheDocument();
  });

  it('renders remote ready chip when openToRemote is true', () => {
    const { rerender } = render(<DoctorCard doctor={makeDoctor({ openToRemote: false })} />);
    expect(screen.queryByText('Remote ready')).not.toBeInTheDocument();

    rerender(<DoctorCard doctor={makeDoctor({ openToRemote: true })} />);
    expect(screen.getByText('Remote ready')).toBeInTheDocument();
  });

  it('renders open to relocation chip when openToRelocation is true', () => {
    const { rerender } = render(<DoctorCard doctor={makeDoctor({ openToRelocation: false })} />);
    expect(screen.queryByText('Open to relocation')).not.toBeInTheDocument();

    rerender(<DoctorCard doctor={makeDoctor({ openToRelocation: true })} />);
    expect(screen.getByText('Open to relocation')).toBeInTheDocument();
  });

  it('links to the candidate detail page', () => {
    render(<DoctorCard doctor={makeDoctor({ userId: 'user-xyz' })} />);

    expect(screen.getByRole('link')).toHaveAttribute('href', '/doctors/user-xyz');
  });
});
