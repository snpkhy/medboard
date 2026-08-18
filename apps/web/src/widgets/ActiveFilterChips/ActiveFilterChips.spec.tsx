import { render as rtlRender, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { JobsQueryProvider } from '../../application/jobs/JobsQueryProvider';
import { I18nProvider } from '../../i18n/I18nProvider';

import { ActiveFilterChips } from './ActiveFilterChips';

const push = jest.fn();
let search = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(search),
}));

const render = (ui: ReactElement) =>
  rtlRender(ui, {
    wrapper: ({ children }) => (
      <I18nProvider>
        <JobsQueryProvider>{children}</JobsQueryProvider>
      </I18nProvider>
    ),
  });

beforeEach(() => {
  push.mockClear();
  search = '';
});

describe('ActiveFilterChips', () => {
  it('renders nothing when no filters are applied', () => {
    render(<ActiveFilterChips />);
    expect(screen.queryByText('Active filters')).not.toBeInTheDocument();
  });

  it('renders one chip per applied filter, with localized enum labels', () => {
    search =
      'query=nurse&specializations=Cardiology&employmentTypes=PART_TIME&shifts=NIGHT&remote=true';
    render(<ActiveFilterChips />);

    expect(screen.getByText('“nurse”')).toBeInTheDocument();
    expect(screen.getByText('Cardiology')).toBeInTheDocument();
    expect(screen.getByText('Part-time')).toBeInTheDocument();
    expect(screen.getByText('Night')).toBeInTheDocument();
    expect(screen.getByText('Remote only')).toBeInTheDocument();
  });

  it('removes only the clicked filter and resets pagination', async () => {
    search = 'specializations=Cardiology,Oncology&page=3';
    render(<ActiveFilterChips />);

    await userEvent.click(screen.getByRole('button', { name: 'Remove filter: Cardiology' }));

    expect(push).toHaveBeenCalledWith('/jobs?specializations=Oncology', { scroll: false });
  });

  it('removes country filter when clicking its chip', async () => {
    search = 'country=Ukraine&page=2';
    render(<ActiveFilterChips />);

    await userEvent.click(screen.getByRole('button', { name: 'Remove filter: Ukraine' }));

    expect(push).toHaveBeenCalledWith('/jobs', { scroll: false });
  });

  it('drops every filter but keeps the sort order when clearing all', async () => {
    search = 'city=Boston&remote=true&sort=SALARY_DESC';
    render(<ActiveFilterChips />);

    await userEvent.click(screen.getByRole('button', { name: 'Clear all' }));

    expect(push).toHaveBeenCalledWith('/jobs?sort=SALARY_DESC', { scroll: false });
  });

  it('offers no "clear all" shortcut for a single filter', () => {
    search = 'remote=true';
    render(<ActiveFilterChips />);
    expect(screen.queryByRole('button', { name: 'Clear all' })).not.toBeInTheDocument();
  });
});
