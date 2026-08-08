import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import { I18nProvider } from '../../i18n';

import { CategorizedSpecializationSelect } from './CategorizedSpecializationSelect';

describe('CategorizedSpecializationSelect', () => {
  it('renders category and specialization selects', () => {
    render(
      <I18nProvider>
        <CategorizedSpecializationSelect value="" onChange={jest.fn()} />
      </I18nProvider>,
    );

    expect(screen.getByLabelText(/Category \/ Direction/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Specialization/i)).toBeInTheDocument();
  });

  it('filters specializations when a category is selected', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();

    render(
      <I18nProvider>
        <CategorizedSpecializationSelect value="" onChange={handleChange} />
      </I18nProvider>,
    );

    // Open category select
    const categorySelect = screen.getByLabelText(/Category \/ Direction/i);
    await user.click(categorySelect);

    // Pick Surgical
    const surgicalOption = await screen.findByRole('option', { name: /Surgical/i });
    await user.click(surgicalOption);

    // Open specialization select
    const specSelect = screen.getByLabelText(/Specialization/i);
    await user.click(specSelect);

    // Should see General Surgery (from surgical category)
    expect(await screen.findByRole('option', { name: /General Surgery/i })).toBeInTheDocument();
  });

  it('auto-detects category from existing value', () => {
    render(
      <I18nProvider>
        <CategorizedSpecializationSelect value="Cardiology" onChange={jest.fn()} />
      </I18nProvider>,
    );

    expect(screen.getByText(/Therapeutic & Internal Medicine/i)).toBeInTheDocument();
    expect(screen.getByText(/Cardiology/i)).toBeInTheDocument();
  });
});
