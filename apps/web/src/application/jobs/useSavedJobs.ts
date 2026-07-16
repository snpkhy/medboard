'use client';

import { useCallback, useEffect, useState } from 'react';

import { fetchSavedJobIds, saveJob, unsaveJob } from '../../lib/api/jobs';

// One fetch per page load shared by every bookmark button; listeners keep
// all mounted buttons in sync when any of them toggles.
let cachedIds: Set<string> | null = null;
let pendingFetch: Promise<Set<string>> | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function loadIds(): Promise<Set<string>> {
  if (cachedIds) return Promise.resolve(cachedIds);
  pendingFetch ??= fetchSavedJobIds()
    .then((ids) => {
      cachedIds = new Set(ids);
      notify();
      return cachedIds;
    })
    .catch(() => {
      pendingFetch = null;
      return new Set<string>();
    });
  return pendingFetch;
}

/** Reset the cache (e.g. after unsave on the saved-jobs page) so the next mount refetches. */
export function invalidateSavedJobs() {
  cachedIds = null;
  pendingFetch = null;
}

export function useSavedJob(jobId: string, enabled: boolean) {
  const [saved, setSaved] = useState(() => cachedIds?.has(jobId) ?? false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const sync = () => setSaved(cachedIds?.has(jobId) ?? false);
    listeners.add(sync);
    void loadIds().then(sync);
    return () => {
      listeners.delete(sync);
    };
  }, [jobId, enabled]);

  const toggle = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    const next = !saved;
    setSaved(next);
    try {
      if (next) {
        await saveJob(jobId);
        cachedIds?.add(jobId);
      } else {
        await unsaveJob(jobId);
        cachedIds?.delete(jobId);
      }
      notify();
    } catch {
      setSaved(!next);
    } finally {
      setBusy(false);
    }
  }, [busy, saved, jobId]);

  return { saved, busy, toggle };
}
