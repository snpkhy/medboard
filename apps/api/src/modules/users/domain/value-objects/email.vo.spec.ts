import { DomainException } from '../../../../shared/domain/domain.exception';

import { Email } from './email.vo';

describe('Email value object', () => {
  it('normalizes to lowercase and trims whitespace', () => {
    const email = Email.create('  John.Doe@Example.COM  ');
    expect(email.value).toBe('john.doe@example.com');
  });

  it('accepts a standard email address', () => {
    expect(Email.create('a@b.co').value).toBe('a@b.co');
  });

  it.each([
    'not-an-email',
    'missing@domain',
    '@no-local.com',
    'spaces in@email.com',
    'two@@at.com',
    '',
  ])('rejects invalid email %p', (raw) => {
    expect(() => Email.create(raw)).toThrow(DomainException);
  });

  it('treats two equal addresses as equal value objects', () => {
    expect(Email.create('x@y.com').equals(Email.create('X@Y.com'))).toBe(true);
  });
});
