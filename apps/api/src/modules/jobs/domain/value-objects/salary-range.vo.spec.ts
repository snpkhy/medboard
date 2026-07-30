import { DomainException } from '../../../../shared/domain/domain.exception';

import { SalaryRange } from './salary-range.vo';

describe('SalaryRange value object', () => {
  it('creates a valid range and defaults currency to UAH', () => {
    const range = SalaryRange.create(100, 200);
    expect(range.min).toBe(100);
    expect(range.max).toBe(200);
    expect(range.currency).toBe('UAH');
  });

  it('upper-cases the supplied currency', () => {
    const range = SalaryRange.create(1, 2, 'eur');
    expect(range.currency).toBe('EUR');
  });

  it('allows equal min and max', () => {
    const range = SalaryRange.create(50, 50);
    expect(range.min).toBe(50);
    expect(range.max).toBe(50);
  });

  it('throws when min is negative', () => {
    expect(() => SalaryRange.create(-1, 100)).toThrow(DomainException);
  });

  it('throws when max is negative', () => {
    expect(() => SalaryRange.create(0, -5)).toThrow(DomainException);
  });

  it('throws when min exceeds max', () => {
    expect(() => SalaryRange.create(200, 100)).toThrow(DomainException);
  });
});
