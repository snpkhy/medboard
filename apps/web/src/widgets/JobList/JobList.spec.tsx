import { JobSummary } from '@medboard/shared-types';
import { render as rtlRender, screen } from '@testing-library/react';
import type { ReactElement } from 'react';


import { I18nProvider } from '../../i18n/I18nProvider';

import { JobList } from './JobList';

// SaveJobButton (rendered by JobCard) pulls in the auth stack (Supabase env).
jest.mock('../SaveJobButton', () => ({ SaveJobButton: () => null }));

// JobCard (rendered per job) reads its labels from the i18n dictionary.
const render = (ui: ReactElement) => rtlRender(ui, { wrapper: I18nProvider });

function makeJob(id: string, title: string): JobSummary {
  return {
    id,
    title,
    employerName: 'Clinic',
    specialization: 'Cardiology',
    employmentType: 'FULL_TIME',
    remote: false,
    urgent: false,
    salaryPeriod: 'YEAR',
    currency: 'USD',
  };
}

describe('JobList', () => {
  it('renders one card per job', () => {
    const jobs = [makeJob('1', 'Cardiologist'), makeJob('2', 'Nurse'), makeJob('3', 'Surgeon')];
    render(<JobList jobs={jobs} />);

    expect(screen.getByText('Cardiologist')).toBeInTheDocument();
    expect(screen.getByText('Nurse')).toBeInTheDocument();
    expect(screen.getByText('Surgeon')).toBeInTheDocument();

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(3);
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/jobs/1', '/jobs/2', '/jobs/3']);
  });

  it('renders the empty state when given no jobs', () => {
    render(<JobList jobs={[]} />);
    expect(screen.getByText('No jobs match these filters')).toBeInTheDocument();
    // Empty state offers a "clear filters" link back to /jobs.
    expect(screen.getByRole('link', { name: 'Clear all filters' })).toHaveAttribute(
      'href',
      '/jobs',
    );
  });
});
