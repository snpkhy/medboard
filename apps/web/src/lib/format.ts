import { type JobSummary, type SalaryPeriod } from '@medboard/shared-types';

const PERIOD_SUFFIX: Record<SalaryPeriod, string> = {
  YEAR: '/yr',
  WEEK: '/wk',
  HOUR: '/hr',
};

const compact = (n: number, currency: string): string =>
  n >= 1000
    ? `${new Intl.NumberFormat('en', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(Number((n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)))}k`
    : new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format(
        n,
      );

export function formatSalary(
  job: Pick<JobSummary, 'salaryMin' | 'salaryMax' | 'salaryPeriod' | 'currency'>,
): string | null {
  if (job.salaryMin == null || job.salaryMax == null) return null;
  const suffix = PERIOD_SUFFIX[job.salaryPeriod] ?? '';
  if (job.salaryPeriod === 'YEAR')
    return `${compact(job.salaryMin, job.currency)}–${compact(job.salaryMax, job.currency)}`;
  const fmt = new Intl.NumberFormat('en', {
    style: 'currency',
    currency: job.currency,
    maximumFractionDigits: 0,
  });
  return `${fmt.format(job.salaryMin)}–${fmt.format(job.salaryMax)}${suffix}`;
}

const DAY_MS = 86_400_000;

/**
 * "2 days ago" / "last week", localized. Day granularity keeps the value stable
 * between the server render and hydration.
 */
export function relativePosted(iso: string | undefined, locale: string): string | null {
  if (!iso) return null;
  const published = new Date(iso).getTime();
  if (!Number.isFinite(published)) return null;

  const days = Math.max(0, Math.floor((Date.now() - published) / DAY_MS));
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (days < 7) return format.format(-days, 'day');
  if (days < 30) return format.format(-Math.floor(days / 7), 'week');
  return format.format(-Math.floor(days / 30), 'month');
}

const JOB_STATUS_MAP: Record<string, { bg: string; color: string; label: string }> = {
  DRAFT: { bg: 'warning.light', color: 'warning.main', label: 'Draft' },
  PUBLISHED: { bg: 'success.light', color: 'success.main', label: 'Published' },
  CLOSED: { bg: 'error.light', color: 'error.main', label: 'Closed' },
  ARCHIVED: { bg: 'grey.300', color: 'text.secondary', label: 'Archived' },
};

export function getJobStatusStyle(status: string) {
  return JOB_STATUS_MAP[status] ?? { bg: 'grey.200', color: 'text.secondary', label: status };
}

const APP_STATUS_MAP: Record<
  string,
  { color: 'primary' | 'warning' | 'secondary' | 'success' | 'error' | 'default'; label: string }
> = {
  SUBMITTED: { color: 'primary', label: 'Submitted' },
  REVIEWING: { color: 'warning', label: 'Reviewing' },
  INTERVIEW: { color: 'secondary', label: 'Interview' },
  OFFER: { color: 'success', label: 'Offer' },
  REJECTED: { color: 'error', label: 'Rejected' },
  WITHDRAWN: { color: 'default', label: 'Withdrawn' },
};

export function getAppStatusStyle(status: string) {
  return APP_STATUS_MAP[status] ?? { color: 'default', label: status };
}
