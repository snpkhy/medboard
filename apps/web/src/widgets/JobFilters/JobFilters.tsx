'use client';

import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import { Badge, Collapse, InputAdornment } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { SPECIALIZATIONS } from '@medboard/shared-types';

import {
  CheckBoxSquare,
  CheckListColumn,
  CheckMarkIcon,
  CheckRowRoot,
  ClearAllButton,
  DesktopAside,
  LocationPayColumn,
  MobileBar,
  MobileDrawer,
  MobileFiltersButton,
  PanelHeader,
  PanelRoot,
  PanelTitle,
  RoundedTextField,
  SearchBox,
  SectionActiveCount,
  SectionContent,
  SectionExpandIcon,
  SectionRoot,
  SectionTitle,
  SectionToggle,
  ShowAllButton,
  TogglesBox,
} from './styled';

const EMPLOYMENT_TYPES: [string, string][] = [
  ['FULL_TIME', 'Full-time'],
  ['PART_TIME', 'Part-time'],
  ['CONTRACT', 'Contract'],
  ['LOCUM', 'Locum'],
  ['INTERNSHIP', 'Internship'],
];

const SHIFTS: [string, string][] = [
  ['DAY', 'Day'],
  ['NIGHT', 'Night'],
  ['ROTATING', 'Rotating'],
  ['WEEKEND', 'Weekend'],
];

const SEARCH_DEBOUNCE_MS = 400;
const SPECIALTY_PREVIEW_COUNT = 8;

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
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle();
        }
      }}
      checked={checked}
    >
      <CheckBoxSquare checked={checked}>{checked && <CheckMarkIcon />}</CheckBoxSquare>
      <span>{label}</span>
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
        onClick={() => setOpen((v) => !v)}
      >
        <SectionTitle component="span">
          {title}
          {activeCount > 0 && (
            <SectionActiveCount component="span">{activeCount}</SectionActiveCount>
          )}
        </SectionTitle>
        <SectionExpandIcon open={open} />
      </SectionToggle>
      <Collapse in={open}>
        <SectionContent>{children}</SectionContent>
      </Collapse>
    </SectionRoot>
  );
}

interface CheckListProps {
  options: { value: string; label: string }[];
  selected: string[];
  onToggle: (value: string) => void;
  /** Show only the first N options with a "Show all" toggle (selected ones always stay visible). */
  previewCount?: number;
}

function CheckList({ options, selected, onToggle, previewCount }: CheckListProps) {
  const [showAll, setShowAll] = useState(false);
  const collapsed = previewCount != null && !showAll && options.length > previewCount;
  const visible = collapsed
    ? options.filter((o, i) => i < previewCount || selected.includes(o.value))
    : options;

  return (
    <CheckListColumn>
      {visible.map((o) => (
        <CheckRow
          key={o.value}
          label={o.label}
          checked={selected.includes(o.value)}
          onToggle={() => onToggle(o.value)}
        />
      ))}
      {previewCount != null && options.length > previewCount && (
        <ShowAllButton component="button" type="button" onClick={() => setShowAll((v) => !v)}>
          {showAll ? 'Show fewer' : `Show all (${options.length})`}
        </ShowAllButton>
      )}
    </CheckListColumn>
  );
}

/** Text/number field that pushes its value to a URL param on Enter, blur, or after a pause. */
function DebouncedParamField({
  label,
  placeholder,
  paramKey,
  urlValue,
  onApply,
  type = 'text',
  startAdornment,
}: {
  label: string;
  placeholder?: string;
  paramKey: string;
  urlValue: string;
  onApply: (key: string, value: string) => void;
  type?: 'text' | 'number';
  startAdornment?: string;
}) {
  const [value, setValue] = useState(urlValue);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setValue(urlValue);
  }, [urlValue]);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    [],
  );

  const apply = (next: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (next === urlValue) return;
    onApply(paramKey, next);
  };

  const handleChange = (next: string) => {
    setValue(next);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => apply(next), SEARCH_DEBOUNCE_MS);
  };

  return (
    <RoundedTextField
      label={label}
      placeholder={placeholder}
      size="small"
      type={type}
      value={value}
      onChange={(e) => handleChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') apply(value);
      }}
      onBlur={() => apply(value)}
      fullWidth
      inputProps={type === 'number' ? { min: 0 } : undefined}
      InputProps={{
        startAdornment: startAdornment ? (
          <InputAdornment position="start">{startAdornment}</InputAdornment>
        ) : undefined,
      }}
    />
  );
}

export function JobFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const push = (next: URLSearchParams) => {
    // Any filter change resets pagination back to the first page.
    next.delete('page');
    router.push(`/jobs?${next.toString()}`);
  };

  const setParam = (key: string, value: string | boolean) => {
    const next = new URLSearchParams(params.toString());
    if (value === '' || value === false) next.delete(key);
    else next.set(key, String(value));
    push(next);
  };

  const getMulti = (key: string): string[] =>
    (params.get(key) ?? '').split(',').filter(Boolean);

  const toggleMulti = (key: string, value: string) => {
    const current = getMulti(key);
    const nextValues = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    const next = new URLSearchParams(params.toString());
    if (nextValues.length === 0) next.delete(key);
    else next.set(key, nextValues.join(','));
    push(next);
  };

  const specializations = getMulti('specializations');
  const employmentTypes = getMulti('employmentTypes');
  const shifts = getMulti('shifts');
  const city = params.get('city') ?? '';
  const salaryMin = params.get('salaryMin') ?? '';

  const activeCount =
    specializations.length +
    employmentTypes.length +
    shifts.length +
    (city ? 1 : 0) +
    (salaryMin ? 1 : 0) +
    (params.get('remote') === 'true' ? 1 : 0) +
    (params.get('urgent') === 'true' ? 1 : 0);

  const panel = (
    <PanelRoot>
      <PanelHeader>
        <PanelTitle>Filters</PanelTitle>
        {activeCount > 0 && (
          <ClearAllButton component="button" onClick={() => router.push('/jobs')}>
            Clear ({activeCount})
          </ClearAllButton>
        )}
      </PanelHeader>

      <SearchBox>
        <DebouncedParamField
          label="Search"
          placeholder="Title, specialty, or company"
          paramKey="query"
          urlValue={params.get('query') ?? ''}
          onApply={setParam}
        />
      </SearchBox>

      <FilterSection title="Specialty" activeCount={specializations.length}>
        <CheckList
          options={SPECIALIZATIONS.map((s) => ({ value: s, label: s }))}
          selected={specializations}
          onToggle={(v) => toggleMulti('specializations', v)}
          previewCount={SPECIALTY_PREVIEW_COUNT}
        />
      </FilterSection>

      <FilterSection title="Job type" activeCount={employmentTypes.length}>
        <CheckList
          options={EMPLOYMENT_TYPES.map(([v, l]) => ({ value: v, label: l }))}
          selected={employmentTypes}
          onToggle={(v) => toggleMulti('employmentTypes', v)}
        />
      </FilterSection>

      <FilterSection title="Shift" activeCount={shifts.length}>
        <CheckList
          options={SHIFTS.map(([v, l]) => ({ value: v, label: l }))}
          selected={shifts}
          onToggle={(v) => toggleMulti('shifts', v)}
        />
      </FilterSection>

      <FilterSection
        title="Location & pay"
        activeCount={(city ? 1 : 0) + (salaryMin ? 1 : 0)}
      >
        <LocationPayColumn>
          <DebouncedParamField
            label="City"
            placeholder="e.g. Boston"
            paramKey="city"
            urlValue={city}
            onApply={setParam}
          />
          <DebouncedParamField
            label="Min. salary"
            placeholder="Any"
            paramKey="salaryMin"
            urlValue={salaryMin}
            onApply={setParam}
            type="number"
            startAdornment="$"
          />
        </LocationPayColumn>
      </FilterSection>

      <TogglesBox>
        <CheckRow
          label="Remote only"
          checked={params.get('remote') === 'true'}
          onToggle={() => setParam('remote', params.get('remote') !== 'true')}
        />
        <CheckRow
          label="Urgent only"
          checked={params.get('urgent') === 'true'}
          onToggle={() => setParam('urgent', params.get('urgent') !== 'true')}
        />
      </TogglesBox>
    </PanelRoot>
  );

  return (
    <>
      <MobileBar>
        <Badge badgeContent={activeCount} color="primary">
          <MobileFiltersButton
            variant="outlined"
            startIcon={<TuneRoundedIcon />}
            onClick={() => setMobileOpen(true)}
          >
            Filters
          </MobileFiltersButton>
        </Badge>
        <MobileDrawer anchor="left" open={mobileOpen} onClose={() => setMobileOpen(false)}>
          {panel}
        </MobileDrawer>
      </MobileBar>

      <DesktopAside component="aside">{panel}</DesktopAside>
    </>
  );
}
