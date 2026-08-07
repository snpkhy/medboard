import {
  formatSalary,
  relativePosted,
  getJobStatusStyle,
  getAppStatusStyle,
  salaryPeriodKeys,
} from './format';

describe('formatSalary', () => {
  it('returns null when either bound is missing', () => {
    expect(
      formatSalary(
        { salaryMin: undefined, salaryMax: 100, salaryPeriod: 'MONTH', currency: 'UAH' } as never,
        'uk',
      ),
    ).toBeNull();
    expect(
      formatSalary(
        { salaryMin: 100, salaryMax: undefined, salaryPeriod: 'MONTH', currency: 'UAH' } as never,
        'uk',
      ),
    ).toBeNull();
  });

  it('writes monthly salaries in full rather than k notation', () => {
    // The default period for this market. Rounding "25 000" to "25k" would hide
    // the digits candidates compare on.
    const out = formatSalary(
      { salaryMin: 25000, salaryMax: 35000, salaryPeriod: 'MONTH', currency: 'UAH' },
      'uk',
    );
    expect(out).toContain('25');
    expect(out).toContain('35');
    expect(out).not.toContain('k');
  });

  it('compacts yearly salaries to k notation', () => {
    const out = formatSalary(
      { salaryMin: 96000, salaryMax: 124000, salaryPeriod: 'YEAR', currency: 'USD' },
      'en',
    );
    expect(out).toContain('96');
    expect(out).toContain('124');
    expect(out).toContain('k');
  });

  it('renders the currency the way the locale writes it', () => {
    // 'en' would produce "UAH 25,000"; the point of passing a locale is ₴.
    expect(
      formatSalary(
        { salaryMin: 25000, salaryMax: 35000, salaryPeriod: 'MONTH', currency: 'UAH' },
        'uk',
      ),
    ).toContain('₴');
  });

  it('leaves the period to the caller instead of baking in an English suffix', () => {
    // Callers render a translated period next to this string, so a "/hr" here
    // showed up as "$40–$60/hr / hour".
    const out = formatSalary(
      { salaryMin: 40, salaryMax: 60, salaryPeriod: 'HOUR', currency: 'USD' },
      'en',
    );
    expect(out).not.toContain('/hr');
    expect(out).toContain('40');
    expect(out).toContain('60');
  });
});

describe('salaryPeriodKeys', () => {
  it('maps every period to its own pair of keys', () => {
    expect(salaryPeriodKeys('MONTH')).toEqual({
      short: 'jobs.perMonth',
      full: 'jobs.perMonthFull',
    });
    expect(salaryPeriodKeys('HOUR').short).toBe('jobs.perHour');
    expect(salaryPeriodKeys('YEAR').full).toBe('jobs.perYearFull');
  });

  it('falls back to the market default rather than mislabelling', () => {
    // The ternaries this replaced fell through to "per hour" for any unknown
    // period — the worst possible default, since it understates pay 160-fold.
    expect(salaryPeriodKeys('WHATEVER' as never).short).toBe('jobs.perMonth');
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
