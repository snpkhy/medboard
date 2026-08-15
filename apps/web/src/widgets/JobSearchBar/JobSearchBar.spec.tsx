import { render as rtlRender, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { JobsQueryProvider } from '../../application/jobs/JobsQueryProvider';
import { I18nProvider } from '../../i18n/I18nProvider';

import { JobSearchBar } from './JobSearchBar';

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

describe('JobSearchBar', () => {
  it('pushes the query once the user stops typing', async () => {
    render(<JobSearchBar />);

    await userEvent.type(screen.getByRole('textbox'), 'nurse');

    // Debounced — nothing navigates mid-word.
    expect(push).not.toHaveBeenCalled();
    await waitFor(() => expect(push).toHaveBeenCalledWith('/jobs?query=nurse', { scroll: false }));
  });

  it('commits immediately on Enter', async () => {
    render(<JobSearchBar />);

    await userEvent.type(screen.getByRole('textbox'), 'icu{Enter}');

    expect(push).toHaveBeenCalledWith('/jobs?query=icu', { scroll: false });
  });

  it('offers a clear button only when a query is applied', async () => {
    render(<JobSearchBar />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();

    search = 'query=nurse&page=2';
    render(<JobSearchBar />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(push).toHaveBeenCalledWith('/jobs', { scroll: false });
  });

  it('reflects a query applied elsewhere, e.g. by removing a chip', () => {
    search = 'query=surgeon';
    render(<JobSearchBar />);
    expect(screen.getByRole('textbox')).toHaveValue('surgeon');
  });
});
