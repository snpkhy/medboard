'use client';

import { employmentTypeKey, shiftKey } from '../../application/jobs/job-filter-options';
import { useJobsQuery } from '../../application/jobs/JobsQueryProvider';
import { useI18n } from '../../i18n/I18nProvider';
import { getSpecializationLabel } from '../../lib/specializations';

import { ChipsRow, ClearAllChip, FilterChip, RowLabel } from './styled';

interface Chip {
  id: string;
  label: string;
  onDelete: () => void;
}

/**
 * Removable summary of every applied filter. Without it the sidebar scrolls out
 * of view and users lose track of why the result set is small.
 */
export function ActiveFilterChips() {
  const { t, locale } = useI18n();
  const { getText, getMulti, getFlag, setText, setFlag, toggleMulti, clearAll, activeCount } =
    useJobsQuery();

  if (activeCount === 0) return null;

  const chips: Chip[] = [];

  const query = getText('query');
  if (query) {
    chips.push({
      id: 'query',
      label: `“${query}”`,
      onDelete: () => setText('query', ''),
    });
  }

  for (const value of getMulti('specializations')) {
    chips.push({
      id: `specializations:${value}`,
      label: getSpecializationLabel(value, t),
      onDelete: () => toggleMulti('specializations', value),
    });
  }

  for (const value of getMulti('employmentTypes')) {
    chips.push({
      id: `employmentTypes:${value}`,
      label: t(employmentTypeKey(value)),
      onDelete: () => toggleMulti('employmentTypes', value),
    });
  }

  for (const value of getMulti('shifts')) {
    chips.push({
      id: `shifts:${value}`,
      label: t(shiftKey(value)),
      onDelete: () => toggleMulti('shifts', value),
    });
  }

  const city = getText('city');
  if (city) {
    chips.push({ id: 'city', label: city, onDelete: () => setText('city', '') });
  }

  const country = getText('country');
  if (country) {
    chips.push({ id: 'country', label: country, onDelete: () => setText('country', '') });
  }

  const rawCurrency = getText('currency') || 'UAH';
  const currency = ['UAH', 'EUR', 'USD'].includes(rawCurrency) ? rawCurrency : 'UAH';
  const salaryMin = getText('salaryMin');
  if (salaryMin) {
    const formatted = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(Number(salaryMin));
    chips.push({
      id: 'salaryMin',
      label: `${t('jobs.minSalary')}: ${formatted}`,
      onDelete: () => setText('salaryMin', ''),
    });
  }

  if (getFlag('remote')) {
    chips.push({
      id: 'remote',
      label: t('jobs.remoteOnly'),
      onDelete: () => setFlag('remote', false),
    });
  }

  if (getFlag('urgent')) {
    chips.push({
      id: 'urgent',
      label: t('jobs.urgentOnly'),
      onDelete: () => setFlag('urgent', false),
    });
  }

  return (
    <ChipsRow
      direction="row"
      spacing={1}
      useFlexGap
      flexWrap="wrap"
      alignItems="center"
      aria-label={t('jobs.activeFiltersLabel')}
    >
      <RowLabel component="span">{t('jobs.activeFiltersLabel')}</RowLabel>
      {chips.map((chip) => (
        // Clickable *and* deletable: the whole chip removes the filter, which
        // gives the root a focusable role=button we can label for screen readers.
        <FilterChip
          key={chip.id}
          label={chip.label}
          size="small"
          aria-label={t('jobs.removeFilter', { name: chip.label })}
          onClick={chip.onDelete}
          onDelete={chip.onDelete}
        />
      ))}
      {chips.length > 1 && (
        <ClearAllChip
          label={t('jobs.clearAll')}
          size="small"
          variant="outlined"
          onClick={clearAll}
        />
      )}
    </ChipsRow>
  );
}
