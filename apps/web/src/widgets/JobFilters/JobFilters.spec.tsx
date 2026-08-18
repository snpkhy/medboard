import { render as rtlRender, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { JobsQueryProvider } from '../../application/jobs/JobsQueryProvider';
import { I18nProvider } from '../../i18n/I18nProvider';

import { JobFilters, JobFiltersTrigger } from './JobFilters';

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

const noop = () => undefined;

beforeEach(() => {
  push.mockClear();
  search = '';
});

describe('JobFilters', () => {
  it('renders every filter group with localized captions', () => {
    render(<JobFilters mobileOpen={false} onCloseMobile={noop} />);

    for (const caption of ['Specialty', 'Job type', 'Shift', 'Location & pay']) {
      expect(screen.getByText(caption)).toBeInTheDocument();
    }
  });

  it('adds a specialization to the URL without dropping existing ones', async () => {
    search = 'specializations=Oncology';
    render(<JobFilters mobileOpen={false} onCloseMobile={noop} />);

    await userEvent.click(screen.getByRole('checkbox', { name: 'Allergology' }));

    expect(push).toHaveBeenCalledWith('/jobs?specializations=Oncology%2CAllergology', {
      scroll: false,
    });
  });

  it('un-ticks an applied filter and clears the param when it was the last one', async () => {
    search = 'shifts=NIGHT';
    render(<JobFilters mobileOpen={false} onCloseMobile={noop} />);

    await userEvent.click(screen.getByRole('button', { name: 'Night', pressed: true }));

    expect(push).toHaveBeenCalledWith('/jobs', { scroll: false });
  });

  it('resets pagination whenever a filter changes', async () => {
    search = 'page=4';
    render(<JobFilters mobileOpen={false} onCloseMobile={noop} />);

    await userEvent.click(screen.getByRole('button', { name: 'Remote only', pressed: false }));

    expect(push).toHaveBeenCalledWith('/jobs?remote=true', { scroll: false });
  });

  it('updates URL when country is typed in', async () => {
    search = '';
    render(<JobFilters mobileOpen={false} onCloseMobile={noop} />);

    const countryInput = screen.getByRole('textbox', { name: 'Country' });
    await userEvent.type(countryInput, 'Ukraine');
    // DebouncedTextField commits on blur or enter.
    await userEvent.tab();

    expect(push).toHaveBeenCalledWith('/jobs?country=Ukraine', { scroll: false });
  });

  it('expands the specialty list in place rather than scrolling inside the panel', async () => {
    render(<JobFilters mobileOpen={false} onCloseMobile={noop} />);

    // Only a preview is rendered up front, so the panel stays inside one viewport.
    expect(screen.queryByRole('checkbox', { name: 'General Practice' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Show all/ }));

    expect(screen.getByRole('checkbox', { name: 'General Practice' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show fewer' })).toBeInTheDocument();
  });

  it('keeps an applied specialty visible even while collapsed', () => {
    search = 'specializations=General Practice';
    render(<JobFilters mobileOpen={false} onCloseMobile={noop} />);

    expect(screen.getByRole('checkbox', { name: 'General Practice' })).toBeInTheDocument();
  });

  it('narrows the specialty list as the user types, keeping selected values visible', async () => {
    search = 'specializations=Oncology';
    render(<JobFilters mobileOpen={false} onCloseMobile={noop} />);

    await userEvent.type(screen.getByRole('textbox', { name: 'Find a specialty' }), 'cardi');

    expect(screen.getByRole('checkbox', { name: 'Cardiology' })).toBeInTheDocument();
    // Selected-but-non-matching stays so it can still be removed.
    expect(screen.getByRole('checkbox', { name: 'Oncology' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Radiology' })).not.toBeInTheDocument();
    // A search shows all its matches, so the expand toggle is out of the way.
    expect(screen.queryByRole('button', { name: /Show all/ })).not.toBeInTheDocument();
  });

  it('reports how many specialties matched nothing', async () => {
    render(<JobFilters mobileOpen={false} onCloseMobile={noop} />);

    await userEvent.type(screen.getByRole('textbox', { name: 'Find a specialty' }), 'zzzz');

    expect(screen.getByText('No specialty matches “zzzz”')).toBeInTheDocument();
  });

  it('shows the applied filter count on the panel and the mobile trigger', () => {
    search = 'shifts=NIGHT,DAY&remote=true';
    render(
      <>
        <JobFiltersTrigger onClick={noop} />
        <JobFilters mobileOpen={false} onCloseMobile={noop} />
      </>,
    );

    expect(screen.getByRole('button', { name: 'Open filters' })).toBeInTheDocument();
    // 2 shifts + remote — surfaced next to the "Filters" heading.
    const heading = screen.getByRole('heading', { name: /Filters/ });
    expect(within(heading).getByText('3')).toBeInTheDocument();
  });

  it('closes the mobile drawer when the user confirms the selection', async () => {
    const onCloseMobile = jest.fn();
    render(<JobFilters mobileOpen onCloseMobile={onCloseMobile} />);

    await userEvent.click(screen.getByRole('button', { name: 'Show results' }));

    expect(onCloseMobile).toHaveBeenCalled();
  });
});
