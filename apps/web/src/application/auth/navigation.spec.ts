import { homePathForRole } from './navigation';

describe('homePathForRole', () => {
  it('sends employers to the dashboard', () => {
    expect(homePathForRole('EMPLOYER')).toBe('/dashboard');
  });

  it('sends doctors to the jobs board', () => {
    expect(homePathForRole('DOCTOR')).toBe('/jobs');
  });

  it('defaults null to the jobs board', () => {
    expect(homePathForRole(null)).toBe('/jobs');
  });

  it('defaults unknown roles to the jobs board', () => {
    expect(homePathForRole('SOMETHING_ELSE' as never)).toBe('/jobs');
  });
});
