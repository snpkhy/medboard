import { formatSalary, employmentLabel, shiftLabel, getJobStatusStyle, getAppStatusStyle } from './format';

describe('formatSalary', () => {
  it('returns null when either bound is missing', () => {
    expect(formatSalary({ salaryMin: undefined, salaryMax: 100, salaryPeriod: 'YEAR', currency: 'USD' } as never)).toBeNull();
    expect(formatSalary({ salaryMin: 100, salaryMax: undefined, salaryPeriod: 'YEAR', currency: 'USD' } as never)).toBeNull();
  });

  it('compacts yearly salaries to k notation', () => {
    const out = formatSalary({ salaryMin: 96000, salaryMax: 124000, salaryPeriod: 'YEAR', currency: 'USD' });
    expect(out).toContain('96');
    expect(out).toContain('124');
    expect(out).toContain('k');
  });

  it('formats hourly salaries with a period suffix', () => {
    const out = formatSalary({ salaryMin: 40, salaryMax: 60, salaryPeriod: 'HOUR', currency: 'USD' });
    expect(out).toContain('/hr');
  });
});

describe('label helpers', () => {
  it('maps known employment types and falls back to the raw value', () => {
    expect(employmentLabel('FULL_TIME')).toBe('Full-time');
    expect(employmentLabel('UNKNOWN')).toBe('UNKNOWN');
  });

  it('maps shifts and returns null for undefined', () => {
    expect(shiftLabel('NIGHT')).toBe('Night');
    expect(shiftLabel(undefined)).toBeNull();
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
