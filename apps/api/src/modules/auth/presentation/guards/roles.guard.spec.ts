import { Reflector } from '@nestjs/core';

import { RolesGuard } from './roles.guard';

function httpContext(user: unknown): any {
  return {
    getType: () => 'http',
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  };
}

describe('RolesGuard', () => {
  let reflector: jest.Mocked<Pick<Reflector, 'getAllAndOverride'>>;
  let guard: RolesGuard;

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn() };
    guard = new RolesGuard(reflector as unknown as Reflector);
  });

  it('allows public routes outright', () => {
    reflector.getAllAndOverride.mockReturnValueOnce(true); // isPublic
    expect(guard.canActivate(httpContext({ role: 'DOCTOR' }))).toBe(true);
  });

  it('allows when no @Roles metadata is present', () => {
    reflector.getAllAndOverride
      .mockReturnValueOnce(false) // isPublic
      .mockReturnValueOnce(undefined); // requiredRoles
    expect(guard.canActivate(httpContext({ role: 'DOCTOR' }))).toBe(true);
  });

  it('allows a user whose role matches a required role', () => {
    reflector.getAllAndOverride
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(['EMPLOYER']);
    expect(guard.canActivate(httpContext({ role: 'EMPLOYER' }))).toBe(true);
  });

  it('forbids a user whose role does not match', () => {
    reflector.getAllAndOverride
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(['EMPLOYER']);
    expect(guard.canActivate(httpContext({ role: 'DOCTOR' }))).toBe(false);
  });

  it('forbids when there is no user on the request', () => {
    reflector.getAllAndOverride
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(['EMPLOYER']);
    expect(guard.canActivate(httpContext(undefined))).toBe(false);
  });
});
