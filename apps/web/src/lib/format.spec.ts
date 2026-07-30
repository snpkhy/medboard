import { formatSalary, relativePosted, getJobStatusStyle, getAppStatusStyle } from './format';

describe('formatSalary', () => {
  it('returns null when either bound is missing', () => {
    expect(
      formatSalary({
        salaryMin: undefined,
        salaryMax: 100,
        salaryPeriod: 'YEAR',
        currency: 'USD',
      } as never),
    ).toBeNull();
    expect(
      formatSalary({
        salaryMin: 100,
        salaryMax: undefined,
        salaryPeriod: 'YEAR',
        currency: 'USD',
      } as never),
    ).toBeNull();
  });

  it('compacts yearly salaries to k notation', () => {
    const out = formatSalary({
      salaryMin: 96000,
      salaryMax: 124000,
      salaryPeriod: 'YEAR',
      currency: 'USD',
    });
    expect(out).toContain('96');
    expect(out).toContain('124');
    expect(out).toContain('k');
  });

  it('formats hourly salaries with a period suffix', () => {
    const out = formatSalary({
      salaryMin: 40,
      salaryMax: 60,
      salaryPeriod: 'HOUR',
      currency: 'USD',
    });
    expect(out).toContain('/hr');
  });
});

describe('relativePosted', () => {
  const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

  it('returns null without a usable date', () => {
    expect(relativePosted(undefined, 'en')).toBeNull();
    expect(relativePosted('not-a-date', 'en')).toBeNull();
  });

  it('describes recent postings in days', () => {
    expect(relativePosted(daysAgo(0), 'en')).toBe('today');
    expect(relativePosted(daysAgo(2), 'en')).toBe('2 days ago');
  });

  it('switches to coarser units as the posting ages', () => {
    expect(relativePosted(daysAgo(10), 'en')).toBe('last week');
    expect(relativePosted(daysAgo(70), 'en')).toBe('2 months ago');
  });

  it('localizes the phrasing', () => {
    expect(relativePosted(daysAgo(3), 'uk')).toContain('тому');
    expect(relativePosted(daysAgo(3), 'uk')).not.toBe(relativePosted(daysAgo(3), 'en'));
  });
});

describe('status style maps', () => {
  it('returns a style for every known job status and a default otherwise', () => {
    expect(getJobStatusStyle('PUBLISHED').label).toBe('Published');
    expect(getJobStatusStyle('???').label).toBe('???');
  });

  it('returns a style for every known application status', () => {
    expect(getAppStatusStyle('OFFER').color).toBe('success');
    expect(getAppStatusStyle('WITHDRAWN').label).toBe('Withdrawn');
  });
});
