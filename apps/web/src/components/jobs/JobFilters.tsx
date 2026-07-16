'use client';

import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import {
  Badge,
  Box,
  Button,
  Drawer,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { SPECIALIZATIONS } from '@medboard/shared-types';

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

interface CheckRowProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function CheckRow({ label, checked, onToggle }: CheckRowProps) {
  return (
    <Box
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
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        cursor: 'pointer',
        px: 1,
        py: 0.9,
        borderRadius: '8px',
        fontSize: '0.9063rem',
        color: checked ? 'text.primary' : 'text.secondary',
        fontWeight: checked ? 600 : 400,
        transition: 'background 0.12s',
        '&:hover': { bgcolor: '#F6F8FB' },
        '&:focus-visible': { outline: '2px solid #2B4C7E', outlineOffset: -2 },
      }}
    >
      <Box
        sx={{
          width: 19,
          height: 19,
          borderRadius: '6px',
          border: '1.6px solid',
          borderColor: checked ? '#2B4C7E' : '#E2E8F0',
          bgcolor: checked ? '#2B4C7E' : 'transparent',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          transition: 'all 0.12s',
          flexShrink: 0,
        }}
      >
        {checked && <CheckRoundedIcon sx={{ fontSize: 13 }} />}
      </Box>
      <span>{label}</span>
    </Box>
  );
}

interface CheckGroupProps {
  title: string;
  options: { value: string; label: string }[];
  selected: string[];
  onToggle: (value: string) => void;
}

function CheckGroup({ title, options, selected, onToggle }: CheckGroupProps) {
  return (
    <Box sx={{ py: 2, px: 2.25, borderBottom: '1px solid', borderColor: '#EDF2F9' }}>
      <Typography
        sx={{
          fontSize: 13,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#8896A6',
          fontWeight: 700,
          mb: 1.5,
        }}
      >
        {title}
      </Typography>
      <Box role="group" aria-label={title} sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
        {options.map((o) => (
          <CheckRow
            key={o.value}
            label={o.label}
            checked={selected.includes(o.value)}
            onToggle={() => onToggle(o.value)}
          />
        ))}
      </Box>
    </Box>
  );
}

export function JobFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const urlQuery = params.get('query') ?? '';
  const [search, setSearch] = useState(urlQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the search box in sync when the URL changes externally (e.g. "Clear").
  useEffect(() => {
    setSearch(urlQuery);
  }, [urlQuery]);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    [],
  );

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

  const applySearch = (value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value === urlQuery) return;
    setParam('query', value);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (value !== (params.get('query') ?? '')) setParam('query', value);
    }, SEARCH_DEBOUNCE_MS);
  };

  const activeCount =
    getMulti('specializations').length +
    getMulti('employmentTypes').length +
    getMulti('shifts').length +
    (params.get('remote') === 'true' ? 1 : 0) +
    (params.get('urgent') === 'true' ? 1 : 0);

  const panel = (
      <Box
        sx={{
          bgcolor: '#fff',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '18px',
          boxShadow: '0 1px 2px rgba(30,50,80,0.06)',
          overflow: 'hidden',
        }}
      >

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2.25,
            pt: 2,
            pb: 0.5,
          }}
        >
          <Typography sx={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Filters
          </Typography>
          {activeCount > 0 && (
            <Typography
              component="button"
              onClick={() => router.push('/jobs')}
              sx={{
                border: 0,
                bgcolor: 'transparent',
                color: '#2B4C7E',
                fontFamily: 'inherit',
                fontWeight: 650,
                fontSize: '0.8438rem',
                cursor: 'pointer',
                p: 0,
              }}
            >
              Clear ({activeCount})
            </Typography>
          )}
        </Box>

        <Box sx={{ p: 2.25, borderBottom: '1px solid', borderColor: '#EDF2F9' }}>
          <TextField
            label="Search"
            size="small"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') applySearch(search);
            }}
            onBlur={() => applySearch(search)}
            fullWidth
            InputProps={{
              sx: { borderRadius: '12px' }
            }}
          />
        </Box>

        <CheckGroup
          title="Specialty"
          options={SPECIALIZATIONS.map((s) => ({ value: s, label: s }))}
          selected={getMulti('specializations')}
          onToggle={(v) => toggleMulti('specializations', v)}
        />

        <CheckGroup
          title="Job type"
          options={EMPLOYMENT_TYPES.map(([v, l]) => ({ value: v, label: l }))}
          selected={getMulti('employmentTypes')}
          onToggle={(v) => toggleMulti('employmentTypes', v)}
        />

        <CheckGroup
          title="Shift"
          options={SHIFTS.map(([v, l]) => ({ value: v, label: l }))}
          selected={getMulti('shifts')}
          onToggle={(v) => toggleMulti('shifts', v)}
        />

        <Box sx={{ py: 2, px: 2.25 }}>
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
        </Box>
      </Box>
  );

  return (
    <>

      <Box sx={{ display: { xs: 'block', md: 'none' }, width: '100%' }}>
        <Badge badgeContent={activeCount} color="primary">
          <Button
            variant="outlined"
            startIcon={<TuneRoundedIcon />}
            onClick={() => setMobileOpen(true)}
            sx={{ bgcolor: '#fff' }}
          >
            Filters
          </Button>
        </Badge>
        <Drawer
          anchor="left"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          PaperProps={{ sx: { width: 312, p: 1.5, bgcolor: 'background.default' } }}
        >
          {panel}
        </Drawer>
      </Box>

      <Box
        component="aside"
        sx={{
          width: 276,
          flexShrink: 0,
          position: 'sticky',
          top: 86,
          alignSelf: 'start',
          display: { xs: 'none', md: 'block' },
        }}
      >
        {panel}
      </Box>
    </>
  );
}
