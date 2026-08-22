'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import React, { createContext, useContext, useMemo, useTransition } from 'react';

/** Multi-value params are stored comma-joined in the URL (`?shifts=DAY,NIGHT`). */
export const MULTI_KEYS = ['specializations', 'employmentTypes', 'shifts'] as const;
/** Booleans live in the URL only when true (`?remote=true`). */
export const FLAG_KEYS = ['remote', 'urgent'] as const;
/** Free-text / numeric params. */
export const TEXT_KEYS = ['query', 'city', 'country', 'salaryMin', 'currency'] as const;

export type MultiKey = (typeof MULTI_KEYS)[number];
export type FlagKey = (typeof FLAG_KEYS)[number];
export type TextKey = (typeof TEXT_KEYS)[number];

interface JobsQueryValue {
  getText: (key: TextKey | 'sort') => string;
  getMulti: (key: MultiKey) => string[];
  getFlag: (key: FlagKey) => boolean;
  setText: (key: TextKey | 'sort', value: string) => void;
  setFlag: (key: FlagKey, value: boolean) => void;
  toggleMulti: (key: MultiKey, value: string) => void;
  clearAll: () => void;
  goToPage: (page: number) => void;
  /** Number of applied filters, excluding sort and pagination. */
  activeCount: number;
  /** True while the server component re-renders after a param change. */
  isPending: boolean;
}

const JobsQueryContext = createContext<JobsQueryValue | null>(null);

export function useJobsQuery(): JobsQueryValue {
  const ctx = useContext(JobsQueryContext);
  if (!ctx) throw new Error('useJobsQuery must be used within JobsQueryProvider');
  return ctx;
}

/**
 * Single owner of the `/jobs` URL search params. Every filter widget reads and
 * writes through here, so navigation stays inside one `useTransition` and the
 * results list can show a shared pending state instead of freezing silently.
 */
export function JobsQueryProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const search = params.toString();

  const value = useMemo<JobsQueryValue>(() => {
    const current = new URLSearchParams(search);
    const draft = () => new URLSearchParams(search);

    const push = (next: URLSearchParams) => {
      const qs = next.toString();
      startTransition(() => router.push(qs ? `/jobs?${qs}` : '/jobs', { scroll: false }));
    };

    /** Any filter change invalidates the current page offset. */
    const pushAsFilter = (next: URLSearchParams) => {
      next.delete('page');
      push(next);
    };

    const getText = (key: TextKey | 'sort') => current.get(key) ?? '';
    const getMulti = (key: MultiKey) => (current.get(key) ?? '').split(',').filter(Boolean);
    const getFlag = (key: FlagKey) => current.get(key) === 'true';

    const setMultiValues = (key: MultiKey, values: string[]) => {
      const next = draft();
      if (values.length === 0) next.delete(key);
      else next.set(key, values.join(','));
      pushAsFilter(next);
    };

    return {
      getText,
      getMulti,
      getFlag,

      setText: (key, value) => {
        if (value === getText(key)) return;
        const next = draft();
        if (value === '') next.delete(key);
        else next.set(key, value);
        pushAsFilter(next);
      },

      setFlag: (key, value) => {
        const next = draft();
        if (value) next.set(key, 'true');
        else next.delete(key);
        pushAsFilter(next);
      },

      toggleMulti: (key, value) => {
        const selected = getMulti(key);
        setMultiValues(
          key,
          selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value],
        );
      },

      clearAll: () => {
        // Sort is a view preference, not a filter — it survives "clear all".
        const next = new URLSearchParams();
        const sort = current.get('sort');
        if (sort) next.set('sort', sort);
        push(next);
      },

      goToPage: (page) => {
        const next = draft();
        if (page <= 1) next.delete('page');
        else next.set('page', String(page));
        push(next);
      },

      activeCount:
        MULTI_KEYS.reduce((sum, key) => sum + getMulti(key).length, 0) +
        FLAG_KEYS.filter(getFlag).length +
        TEXT_KEYS.filter((key) => getText(key) !== '').length,

      isPending,
    };
  }, [search, router, isPending]);

  return <JobsQueryContext.Provider value={value}>{children}</JobsQueryContext.Provider>;
}
