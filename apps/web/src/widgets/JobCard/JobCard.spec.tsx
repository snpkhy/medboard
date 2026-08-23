import { JobSummary } from '@medboard/shared-types';
import { render as rtlRender, screen } from '@testing-library/react';
import type { ReactElement } from 'react';


import { I18nProvider } from '../../i18n/I18nProvider';

import { JobCard } from './JobCard';

// SaveJobButton pulls in the auth stack (Supabase env) — irrelevant to card rendering.
jest.mock('../SaveJobButton', () => ({ SaveJobButton: () => null }));

// JobCard reads its chrome labels from the i18n dictionary; wrap every render in
// the provider. Default locale is English, so the source strings still assert.
// Using the `wrapper` option keeps the provider in place across `rerender`.
const render = (ui: ReactElement) => rtlRender(ui, { wrapper: I18nProvider });

function makeJob(overrides: Partial<JobSummary> = {}): JobSummary {
  return {
    id: 'job-1',
    title: 'Cardiologist',
    employerName: 'St. Mary Hospital',
    specialization: 'Cardiology',
    employmentType: 'FULL_TIME',
    remote: false,
    urgent: false,
    salaryMin: 96000,
    salaryMax: 124000,
    salaryPeriod: 'YEAR',
    currency: 'USD',
    ...overrides,
  };
}

describe('JobCard', () => {
  it('renders title, specialization and employment label', () => {
    render(<JobCard job={makeJob()} />);
    expect(screen.getByText('Cardiologist')).toBeInTheDocument();
    expect(screen.getByText('Cardiology')).toBeInTheDocument();
    expect(screen.getByText('Full-time')).toBeInTheDocument();
  });

  it('shows the employer name when present', () => {
    render(<JobCard job={makeJob({ employerName: 'St. Mary Hospital' })} />);
    expect(screen.getByText('St. Mary Hospital')).toBeInTheDocument();
  });

  it('falls back to "Medical employer" when employerName is null', () => {
    render(<JobCard job={makeJob({ employerName: null })} />);
    expect(screen.getByText('Medical employer')).toBeInTheDocument();
  });

  it('renders a formatted salary when bounds are present', () => {
    render(
      <JobCard job={makeJob({ salaryMin: 96000, salaryMax: 124000, salaryPeriod: 'YEAR' })} />,
    );
    expect(screen.getByText(/96/)).toBeInTheDocument();
    expect(screen.getByText(/124/)).toBeInTheDocument();
    expect(screen.queryByText('Salary negotiable')).not.toBeInTheDocument();
  });

  it('renders "Salary negotiable" when salary bounds are missing', () => {
    render(<JobCard job={makeJob({ salaryMin: undefined, salaryMax: undefined })} />);
    expect(screen.getByText('Salary negotiable')).toBeInTheDocument();
  });

  it('renders the Remote chip only when job.remote is true', () => {
    const { rerender } = render(<JobCard job={makeJob({ remote: false })} />);
    expect(screen.queryByText('Remote')).not.toBeInTheDocument();
    rerender(<JobCard job={makeJob({ remote: true })} />);
    expect(screen.getByText('Remote')).toBeInTheDocument();
  });

  it('renders the Urgent chip only when job.urgent is true', () => {
    const { rerender } = render(<JobCard job={makeJob({ urgent: false })} />);
    expect(screen.queryByText('Urgent')).not.toBeInTheDocument();
    rerender(<JobCard job={makeJob({ urgent: true })} />);
    expect(screen.getByText('Urgent')).toBeInTheDocument();
  });

  it('links to the job detail page', () => {
    render(<JobCard job={makeJob({ id: 'abc-123' })} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/jobs/abc-123');
  });
});
