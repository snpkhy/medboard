'use client';

import { FormControl, MenuItem, Select } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';

import { type JobSortOrder } from '@medboard/shared-types';

const SORT_OPTIONS: [JobSortOrder, string][] = [
  ['NEWEST', 'Newest'],
  ['SALARY_DESC', 'Salary: high to low'],
  ['SALARY_ASC', 'Salary: low to high'],
];

export function JobSortSelect() {
  const router = useRouter();
  const params = useSearchParams();

  const value = params.get('sort') ?? 'NEWEST';

  const handleChange = (sort: string) => {
    const next = new URLSearchParams(params.toString());
    if (sort === 'NEWEST') next.delete('sort');
    else next.set('sort', sort);
    next.delete('page');
    router.push(`/jobs?${next.toString()}`);
  };

  return (
    <FormControl size="small" sx={{ minWidth: 200 }}>
      <Select
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        inputProps={{ 'aria-label': 'Sort jobs' }}
        sx={{ borderRadius: '12px', bgcolor: '#fff', fontWeight: 600 }}
      >
        {SORT_OPTIONS.map(([v, label]) => (
          <MenuItem key={v} value={v}>
            {label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
