import { UserRole } from './user-role.vo';

describe('UserRole enum', () => {
  it('maps to the expected string values', () => {
    expect(UserRole.Doctor).toBe('DOCTOR');
    expect(UserRole.Employer).toBe('EMPLOYER');
    expect(UserRole.Admin).toBe('ADMIN');
  });

  it('exposes exactly the three known roles', () => {
    expect(Object.values(UserRole).sort()).toEqual(['ADMIN', 'DOCTOR', 'EMPLOYER']);
  });
});
