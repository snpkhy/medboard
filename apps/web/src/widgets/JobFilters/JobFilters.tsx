'use client';

import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import { Collapse, FormControl, InputAdornment, InputLabel, MenuItem, Select } from '@mui/material';
import { useMemo, useState } from 'react';

import { SPECIALIZATION_CATEGORIES, type SpecializationCategoryId } from '@medboard/shared-types';

import {
  EMPLOYMENT_TYPE_OPTIONS,
  SHIFT_OPTIONS,
  employmentTypeKey,
  shiftKey,
} from '../../application/jobs/job-filter-options';
import { useJobsQuery } from '../../application/jobs/JobsQueryProvider';
import { useI18n } from '../../i18n/I18nProvider';
import {
  SPECIALIZATIONS,
  getSpecializationCategoryLabel,
  getSpecializationLabel,
  getSpecializationsByCategory,
  sortSpecialties,
} from '../../lib/specializations';
import { DebouncedTextField } from '../../ui-kit/DebouncedTextField';
import { TogglePill, TogglePillGroup } from '../../ui-kit/TogglePillGroup';

import {
  CategorySelectWrapper,
  CheckBoxSquare,
  CheckListColumn,
  CheckMarkIcon,
  CheckRowLabel,
  CheckRowRoot,
  ClearAllButton,
  DesktopAside,
  DrawerCloseButton,
  DrawerFooter,
  DrawerFooterButton,
  DrawerHeader,
  DrawerPanelLayout,
  DrawerScrollArea,
  LocationPayColumn,
  MobileDrawer,
  MobileFiltersBadge,
  MobileFiltersButton,
  NoMatchText,
  PanelHeader,
  PanelRoot,
  PanelTitle,
  QuickFilterStrip,
  SectionActiveCount,
  SectionContent,
  SectionExpandIcon,
  SectionRoot,
  SectionTitle,
  SectionToggle,
  ShowAllButton,
  SpecialtySearchField,
} from './styled';

/**
 * The single value that changed between two selections. The pill group reports a
 * whole array, while the URL layer toggles one param value at a time (so each
 * change is one history entry with pagination reset).
 */
function diffOne(before: readonly string[], after: readonly string[]): string {
  return after.find((v) => !before.includes(v)) ?? before.find((v) => !after.includes(v)) ?? '';
}

/** Rows shown before "show all" — keeps the whole panel inside one viewport. */
const SPECIALTY_PREVIEW_COUNT = 6;

interface CheckRowProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function CheckRow({ label, checked, onToggle }: CheckRowProps) {
  return (
    <CheckRowRoot
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onToggle();
        }
      }}
      checked={checked}
    >
      <CheckBoxSquare checked={checked}>{checked && <CheckMarkIcon />}</CheckBoxSquare>
      <CheckRowLabel component="span" title={label}>
        {label}
      </CheckRowLabel>
    </CheckRowRoot>
  );
}

interface FilterSectionProps {
  title: string;
  /** Number of currently active values inside the section — shown next to the title. */
  activeCount?: number;
  children: React.ReactNode;
}

/** Collapsible filter group: the caption is a button that folds the section. */
function FilterSection({ title, activeCount = 0, children }: FilterSectionProps) {
  const [open, setOpen] = useState(true);
  return (
    <SectionRoot>
      <SectionToggle
        component="button"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <SectionTitle component="span">
          {title}
          {activeCount > 0 && (
            <SectionActiveCount component="span">{activeCount}</SectionActiveCount>
          )}
        </SectionTitle>
        <SectionExpandIcon open={open} />
      </SectionToggle>
      <Collapse in={open} unmountOnExit>
        <SectionContent>{children}</SectionContent>
      </Collapse>
    </SectionRoot>
  );
}

/**
 * Specialty picker: 20 options, so it gets a search box plus inline expansion.
 * Expanding in place (instead of scrolling inside the panel) avoids a nested
 * scroll area that would trap the page's wheel events.
 */
function SpecialtyFilter() {
  const { t, locale } = useI18n();
  const { getMulti, toggleMulti } = useJobsQuery();
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);
  const selected = getMulti('specializations');
  const query = search.trim();

  const categoryOptions = useMemo(() => {
    const list: readonly string[] =
      category === 'all'
        ? (SPECIALIZATIONS as readonly string[])
        : getSpecializationsByCategory(category as SpecializationCategoryId);
    return sortSpecialties(list, locale, t);
  }, [category, locale, t]);

  const matches = useMemo(() => {
    const needle = query.toLowerCase();
    if (!needle) return categoryOptions;
    // Selected options stay visible so a filter can always be un-ticked.
    return categoryOptions.filter((option) => {
      const localized = getSpecializationLabel(option, t).toLowerCase();
      return (
        option.toLowerCase().includes(needle) ||
        localized.includes(needle) ||
        selected.includes(option)
      );
    });
    // categoryOptions is already sorted; filter preserves that order.
  }, [categoryOptions, query, selected, t]);

  // While searching, every match is shown — the result set is already narrow.
  const collapsed = !query && !showAll && matches.length > SPECIALTY_PREVIEW_COUNT;
  const visible = collapsed
    ? matches.filter(
        (option, index) => index < SPECIALTY_PREVIEW_COUNT || selected.includes(option),
      )
    : matches;

  return (
    <>
      <CategorySelectWrapper>
        <FormControl size="small" fullWidth>
          <InputLabel id="job-filters-category-label">
            {t('specializationCategories.categoryLabel')}
          </InputLabel>
          <Select
            labelId="job-filters-category-label"
            label={t('specializationCategories.categoryLabel')}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setShowAll(false);
            }}
          >
            <MenuItem value="all">{t('specializationCategories.all')}</MenuItem>
            {SPECIALIZATION_CATEGORIES.map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>
                {getSpecializationCategoryLabel(cat.id, t)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </CategorySelectWrapper>

      <SpecialtySearchField
        size="small"
        fullWidth
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t('jobs.specialtySearchPlaceholder')}
        inputProps={{ 'aria-label': t('jobs.specialtySearchPlaceholder') }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchRoundedIcon fontSize="small" />
            </InputAdornment>
          ),
        }}
      />
      <CheckListColumn>
        {visible.map((option) => (
          <CheckRow
            key={option}
            label={getSpecializationLabel(option, t)}
            checked={selected.includes(option)}
            onToggle={() => toggleMulti('specializations', option)}
          />
        ))}
        {visible.length === 0 && <NoMatchText>{t('jobs.noSpecialtyMatch', { query })}</NoMatchText>}
        {!query && matches.length > SPECIALTY_PREVIEW_COUNT && (
          <ShowAllButton
            component="button"
            type="button"
            onClick={() => setShowAll((value) => !value)}
          >
            {showAll ? t('jobs.showFewer') : t('jobs.showAll', { count: matches.length })}
          </ShowAllButton>
        )}
      </CheckListColumn>
    </>
  );
}

/** The filter controls themselves — reused by the desktop aside and mobile drawer. */
function FilterGroups() {
  const { t } = useI18n();
  const { getMulti, getFlag, getText, setText, setFlag, toggleMulti } = useJobsQuery();

  const employmentTypes = getMulti('employmentTypes');
  const shifts = getMulti('shifts');
  const city = getText('city');
  const country = getText('country');
  const salaryMin = getText('salaryMin');
  const currency = getText('currency') || 'UAH';

  return (
    <>
      <QuickFilterStrip>
        <TogglePill
          label={t('jobs.remoteOnly')}
          icon={<HomeWorkOutlinedIcon />}
          checked={getFlag('remote')}
          onChange={(next) => setFlag('remote', next)}
        />
        <TogglePill
          label={t('jobs.urgentOnly')}
          icon={<BoltRoundedIcon />}
          checked={getFlag('urgent')}
          onChange={(next) => setFlag('urgent', next)}
        />
      </QuickFilterStrip>

      <FilterSection title={t('jobs.specialty')} activeCount={getMulti('specializations').length}>
        <SpecialtyFilter />
      </FilterSection>

      <FilterSection title={t('jobs.jobType')} activeCount={employmentTypes.length}>
        <TogglePillGroup
          ariaLabel={t('jobs.jobType')}
          options={EMPLOYMENT_TYPE_OPTIONS.map((option) => ({
            value: option,
            label: t(employmentTypeKey(option)),
          }))}
          selected={employmentTypes}
          // One param at a time keeps pagination reset and URL history sane.
          onChange={(next) => toggleMulti('employmentTypes', diffOne(employmentTypes, next))}
        />
      </FilterSection>

      <FilterSection title={t('jobs.shift')} activeCount={shifts.length}>
        <TogglePillGroup
          ariaLabel={t('jobs.shift')}
          options={SHIFT_OPTIONS.map((option) => ({
            value: option,
            label: t(shiftKey(option)),
          }))}
          selected={shifts}
          onChange={(next) => toggleMulti('shifts', diffOne(shifts, next))}
        />
      </FilterSection>

      <FilterSection
        title={t('jobs.locationAndPay')}
        activeCount={(city ? 1 : 0) + (country ? 1 : 0) + (salaryMin ? 1 : 0)}
      >
        <LocationPayColumn>
          <DebouncedTextField
            label={t('jobs.city')}
            placeholder={t('jobs.cityPlaceholder')}
            size="small"
            fullWidth
            value={city}
            onCommit={(value) => setText('city', value)}
          />
          <DebouncedTextField
            label={t('jobs.country')}
            placeholder={t('jobs.countryPlaceholder')}
            size="small"
            fullWidth
            value={country}
            onCommit={(value) => setText('country', value)}
          />
          <DebouncedTextField
            label={t('jobs.minSalary')}
            placeholder={t('jobs.salaryAnyPlaceholder')}
            size="small"
            fullWidth
            type="number"
            value={salaryMin}
            onCommit={(value) => setText('salaryMin', value)}
            inputProps={{ min: 0 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Select
                    variant="standard"
                    disableUnderline
                    value={currency}
                    onChange={(e) => setText('currency', e.target.value)}
                    sx={{
                      mr: 1,
                      '& .MuiSelect-select': {
                        py: 0,
                        '&:focus': { backgroundColor: 'transparent' },
                      },
                    }}
                  >
                    <MenuItem value="UAH">UAH ₴</MenuItem>
                    <MenuItem value="EUR">EUR €</MenuItem>
                    <MenuItem value="USD">USD $</MenuItem>
                  </Select>
                </InputAdornment>
              ),
            }}
          />
        </LocationPayColumn>
      </FilterSection>
    </>
  );
}

/**
 * Mobile entry point for the filter drawer. Lives in the results toolbar, so the
 * open state is owned by the page and passed in rather than kept here.
 */
export function JobFiltersTrigger({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  const { activeCount } = useJobsQuery();

  return (
    <MobileFiltersBadge badgeContent={activeCount} color="primary" overlap="rectangular">
      <MobileFiltersButton
        variant="outlined"
        startIcon={<TuneRoundedIcon />}
        onClick={onClick}
        aria-label={t('jobs.openFilters')}
      >
        {t('jobs.filters')}
      </MobileFiltersButton>
    </MobileFiltersBadge>
  );
}

interface JobFiltersProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function JobFilters({ mobileOpen, onCloseMobile }: JobFiltersProps) {
  const { t } = useI18n();
  const { activeCount, clearAll } = useJobsQuery();

  return (
    <>
      <MobileDrawer anchor="left" open={mobileOpen} onClose={onCloseMobile}>
        <DrawerPanelLayout>
          <DrawerHeader>
            <PanelTitle component="h2">
              {t('jobs.filters')}
              {activeCount > 0 && (
                <SectionActiveCount component="span">{activeCount}</SectionActiveCount>
              )}
            </PanelTitle>
            <DrawerCloseButton aria-label={t('jobs.closeFilters')} onClick={onCloseMobile}>
              <CloseRoundedIcon />
            </DrawerCloseButton>
          </DrawerHeader>
          <DrawerScrollArea>
            <FilterGroups />
          </DrawerScrollArea>
          <DrawerFooter>
            <DrawerFooterButton variant="outlined" onClick={clearAll} disabled={activeCount === 0}>
              {t('jobs.resetFilters')}
            </DrawerFooterButton>
            <DrawerFooterButton variant="contained" onClick={onCloseMobile}>
              {t('jobs.showResults')}
            </DrawerFooterButton>
          </DrawerFooter>
        </DrawerPanelLayout>
      </MobileDrawer>

      <DesktopAside component="aside" aria-label={t('jobs.filters')}>
        <PanelRoot>
          <PanelHeader>
            <PanelTitle component="h2">
              {t('jobs.filters')}
              {activeCount > 0 && (
                <SectionActiveCount component="span">{activeCount}</SectionActiveCount>
              )}
            </PanelTitle>
            {activeCount > 0 && (
              <ClearAllButton size="small" color="primary" onClick={clearAll}>
                {t('jobs.clear', { count: activeCount })}
              </ClearAllButton>
            )}
          </PanelHeader>
          <FilterGroups />
        </PanelRoot>
      </DesktopAside>
    </>
  );
}
