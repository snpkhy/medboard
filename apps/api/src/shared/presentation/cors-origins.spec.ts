import { parseAllowedOrigins } from './cors-origins';

describe('parseAllowedOrigins', () => {
  it('accepts a single origin', () => {
    expect(parseAllowedOrigins('https://app.example.com')).toEqual(['https://app.example.com']);
  });

  it('strips a trailing slash', () => {
    // A browser Origin header never has one, so this would otherwise match nothing
    // while looking perfectly correct in a hosting dashboard.
    expect(parseAllowedOrigins('https://app.example.com/')).toEqual(['https://app.example.com']);
    expect(parseAllowedOrigins('https://app.example.com///')).toEqual(['https://app.example.com']);
  });

  it('splits a comma-separated list and trims whitespace', () => {
    expect(parseAllowedOrigins(' https://a.example.com , https://b.example.com/ ')).toEqual([
      'https://a.example.com',
      'https://b.example.com',
    ]);
  });

  it('drops empty entries from a trailing comma', () => {
    expect(parseAllowedOrigins('https://a.example.com,')).toEqual(['https://a.example.com']);
  });

  it('returns nothing for a blank value', () => {
    expect(parseAllowedOrigins('   ')).toEqual([]);
  });
});
