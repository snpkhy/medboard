import { type JobSummary, type SalaryPeriod } from '@medboard/shared-types';

/**
 * Dictionary keys for a pay period.
 *
 * Centralised because JobCard and JobDetailView each carried the same
 * three-branch ternary, and both fell through to "per hour" for anything they
 * did not name — so adding MONTH would have labelled monthly salaries hourly in
 * two places. A lookup keyed by the union type makes a new period a compile
 * error instead.
 */
const PERIOD_KEYS: Record<SalaryPeriod, { short: string; full: string }> = {
  MONTH: { short: 'jobs.perMonth', full: 'jobs.perMonthFull' },
  YEAR: { short: 'jobs.perYear', full: 'jobs.perYearFull' },
  WEEK: { short: 'jobs.perWeek', full: 'jobs.perWeekFull' },
  HOUR: { short: 'jobs.perHour', full: 'jobs.perHourFull' },
};

export function salaryPeriodKeys(period: SalaryPeriod): { short: string; full: string } {
  return PERIOD_KEYS[period] ?? PERIOD_KEYS.MONTH;
}

/**
 * Compact "k" notation reads well for an annual US figure ($96k–$124k) and
 * badly for a Ukrainian monthly one: salaries here are written in full
 * ("25 000–35 000 ₴"), and rounding to thousands hides the digits candidates
 * actually compare on. So only yearly ranges compact.
 */
const COMPACTED: readonly SalaryPeriod[] = ['YEAR'];

const money = (locale: string, currency: string) =>
  new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 });

function compact(n: number, locale: string, currency: string): string {
  const fmt = money(locale, currency);
  if (n < 1000) return fmt.format(n);
  return `${fmt.format(Number((n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)))}k`;
}

/**
 * The amount range only — the period is rendered by the caller through
 * `salaryPeriodKeys`, so it stays translated. The previous version appended a
 * hardcoded English "/yr" here *and* callers rendered a translated period next
 * to it, which produced "$40–$60/hr / hour" on a job card.
 *
 * `locale` also drives currency presentation: without it `Intl` renders UAH as
 * "UAH 25,000" instead of "25 000 ₴".
 */
export function formatSalary(
  job: Pick<JobSummary, 'salaryMin' | 'salaryMax' | 'salaryPeriod' | 'currency'>,
  locale: string,
): string | null {
  if (job.salaryMin == null || job.salaryMax == null) return null;

  if (COMPACTED.includes(job.salaryPeriod)) {
    return `${compact(job.salaryMin, locale, job.currency)}–${compact(job.salaryMax, locale, job.currency)}`;
  }

  const fmt = money(locale, job.currency);
  return `${fmt.format(job.salaryMin)}–${fmt.format(job.salaryMax)}`;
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
