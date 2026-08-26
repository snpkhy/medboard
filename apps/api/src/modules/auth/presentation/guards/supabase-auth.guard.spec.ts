import { UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { User } from '../../../../modules/users/domain/entities/user.entity';
import { UserRepository } from '../../../../modules/users/domain/repositories/user.repository';
import { Email } from '../../../../modules/users/domain/value-objects/email.vo';
import { UserRole } from '../../../../modules/users/domain/value-objects/user-role.vo';
import { SyncUserFromSupabaseUseCase } from '../../application/use-cases/sync-user-from-supabase.use-case';
import { AuthUserCache, CachedAuthUser } from '../../infrastructure/cache/auth-user-cache.service';
import { SupabaseJwtVerifier } from '../../infrastructure/jwt/supabase-jwt.verifier';

import { SupabaseAuthGuard } from './supabase-auth.guard';

function httpContext(request: any): any {
  return {
    getType: () => 'http',
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => request }),
  };
}

function makeUser(): User {
  return User.restore('sub-1', {
    email: Email.create('u@example.com'),
    role: UserRole.Doctor,
    firstName: 'Doc',
    lastName: 'Tor',
    avatarUrl: null,
    telegramChatId: null,
    telegramUsername: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

describe('SupabaseAuthGuard', () => {
  let reflector: jest.Mocked<Pick<Reflector, 'getAllAndOverride'>>;
  let jwt: jest.Mocked<Pick<SupabaseJwtVerifier, 'verify'>>;
  let sync: jest.Mocked<Pick<SyncUserFromSupabaseUseCase, 'execute'>>;
  let repo: jest.Mocked<UserRepository>;
  let cache: jest.Mocked<Pick<AuthUserCache, 'get' | 'set' | 'invalidate'>>;
  let guard: SupabaseAuthGuard;
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn().mockReturnValue(false) };
    jwt = { verify: jest.fn() };
    sync = { execute: jest.fn().mockResolvedValue(undefined) };
    repo = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      updateId: jest.fn(),
    };
    cache = { get: jest.fn(), set: jest.fn().mockResolvedValue(undefined), invalidate: jest.fn() };
    guard = new SupabaseAuthGuard(
      reflector as unknown as Reflector,
      jwt as unknown as SupabaseJwtVerifier,
      sync as unknown as SyncUserFromSupabaseUseCase,
      repo,
      cache as unknown as AuthUserCache,
    );
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => errorSpy.mockRestore());

  it('bypasses auth for @Public routes', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);
    const ctx = httpContext({ cookies: {} });
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
    expect(jwt.verify).not.toHaveBeenCalled();
  });

  it('throws Unauthorized when there is no access-token cookie', async () => {
    const ctx = httpContext({ cookies: {} });
    await expect(guard.canActivate(ctx)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('returns the cached user without hitting the repository on a cache hit', async () => {
    jwt.verify.mockResolvedValue({ sub: 'sub-1' } as any);
    const cached: CachedAuthUser = {
      id: 'sub-1',
      email: 'u@example.com',
      role: 'DOCTOR',
      firstName: 'J',
      lastName: 'D',
    };
    cache.get.mockResolvedValue(cached);
    const request: any = { cookies: { 'sb-access-token': 'tok' } };

    await expect(guard.canActivate(httpContext(request))).resolves.toBe(true);
    expect(repo.findById).not.toHaveBeenCalled();
    expect(request.user).toEqual(cached);
  });

  it('uses the user from the repo directly on a cache miss', async () => {
    jwt.verify.mockResolvedValue({ sub: 'sub-1' } as any);
    cache.get.mockResolvedValue(null);
    repo.findById.mockResolvedValue(makeUser());
    const request: any = { cookies: { 'sb-access-token': 'tok' } };

    await expect(guard.canActivate(httpContext(request))).resolves.toBe(true);
    expect(sync.execute).not.toHaveBeenCalled();
    expect(cache.set).toHaveBeenCalledTimes(1);
    expect(request.user.id).toBe('sub-1');
  });

  it('provisions via the sync use-case when the user is absent, then caches', async () => {
    jwt.verify.mockResolvedValue({
      sub: 'sub-1',
      email: 'u@example.com',
      user_metadata: { role: 'employer', firstName: 'Jane', lastName: 'Doe' },
    } as any);
    cache.get.mockResolvedValue(null);
    repo.findById.mockResolvedValueOnce(null).mockResolvedValueOnce(makeUser());
    const request: any = { cookies: { 'sb-access-token': 'tok' } };

    await expect(guard.canActivate(httpContext(request))).resolves.toBe(true);

    expect(sync.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'sub-1', email: 'u@example.com', role: UserRole.Employer }),
    );
    expect(cache.set).toHaveBeenCalledTimes(1);
    expect(request.user.id).toBe('sub-1');
  });

  it('throws Unauthorized when provisioning still yields no user', async () => {
    jwt.verify.mockResolvedValue({ sub: 'sub-1', user_metadata: {} } as any);
    cache.get.mockResolvedValue(null);
    repo.findById.mockResolvedValue(null);
    const request: any = { cookies: { 'sb-access-token': 'tok' } };

    await expect(guard.canActivate(httpContext(request))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('wraps a verification failure as Unauthorized', async () => {
    jwt.verify.mockRejectedValue(new Error('bad jwt'));
    const request: any = { cookies: { 'sb-access-token': 'tok' } };
    await expect(guard.canActivate(httpContext(request))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
