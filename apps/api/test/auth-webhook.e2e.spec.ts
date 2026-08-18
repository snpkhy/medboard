import { createHmac } from 'crypto';

import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';

import { SyncUserFromSupabaseUseCase } from '../src/modules/auth/application/use-cases/sync-user-from-supabase.use-case';
import { AuthUserCache } from '../src/modules/auth/infrastructure/cache/auth-user-cache.service';
import { AuthController } from '../src/modules/auth/presentation/auth.controller';
import { USER_REPOSITORY } from '../src/modules/users/domain/repositories/user.repository';
import { RedisService } from '../src/shared/infrastructure/cache/redis.service';

const SECRET = 'test-webhook-secret';

function sign(rawBody: string): string {
  return 'v1=' + createHmac('sha256', SECRET).update(Buffer.from(rawBody)).digest('hex');
}

describe('Auth webhook (e2e)', () => {
  let app: INestApplication;
  const sync = { execute: jest.fn().mockResolvedValue(undefined) };
  const userRepository = { delete: jest.fn().mockResolvedValue(undefined) };
  const cache = { invalidate: jest.fn().mockResolvedValue(undefined) };
  const redisService = { client: { set: jest.fn(), get: jest.fn(), del: jest.fn() } };

  beforeAll(async () => {
    process.env.SUPABASE_WEBHOOK_SECRET = SECRET;

    const moduleRef = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot()],
      controllers: [AuthController],
      providers: [
        { provide: SyncUserFromSupabaseUseCase, useValue: sync },
        { provide: USER_REPOSITORY, useValue: userRepository },
        { provide: AuthUserCache, useValue: cache },
        { provide: RedisService, useValue: redisService },
      ],
    }).compile();

    app = moduleRef.createNestApplication({ rawBody: true });
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    delete process.env.SUPABASE_WEBHOOK_SECRET;
  });

  beforeEach(() => {
    sync.execute.mockClear();
    userRepository.delete.mockClear();
    cache.invalidate.mockClear();
  });

  function post(body: unknown, signature?: string) {
    const raw = JSON.stringify(body);
    return request(app.getHttpServer())
      .post('/auth/webhook')
      .set('Content-Type', 'application/json')
      .set('x-supabase-signature', signature ?? sign(raw))
      .send(raw);
  }

  it('handles INSERT by syncing the user and invalidating the cache', async () => {
    const body = {
      type: 'INSERT',
      record: {
        id: 'user-1',
        email: 'doc@example.com',
        raw_user_meta_data: { role: 'doctor', firstName: 'Jane', lastName: 'Doe' },
      },
    };

    const res = await post(body);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ success: true });
    expect(sync.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'user-1', email: 'doc@example.com', role: 'DOCTOR' }),
    );
    expect(cache.invalidate).toHaveBeenCalledWith('user-1');
    expect(userRepository.delete).not.toHaveBeenCalled();
  });

  it('handles UPDATE by syncing the user', async () => {
    const body = {
      type: 'UPDATE',
      record: { id: 'user-2', email: 'e@example.com', raw_user_meta_data: { role: 'employer' } },
    };

    const res = await post(body);

    expect(res.status).toBe(201);
    expect(sync.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'user-2', role: 'EMPLOYER' }),
    );
    expect(cache.invalidate).toHaveBeenCalledWith('user-2');
  });

  it('handles DELETE by deleting the user and invalidating the cache', async () => {
    const body = { type: 'DELETE', old_record: { id: 'user-3' } };

    const res = await post(body);

    expect(res.status).toBe(201);
    expect(userRepository.delete).toHaveBeenCalledWith('user-3');
    expect(cache.invalidate).toHaveBeenCalledWith('user-3');
    expect(sync.execute).not.toHaveBeenCalled();
  });

  it('rejects a bad signature with 401', async () => {
    const body = { type: 'INSERT', record: { id: 'x', email: 'x@x.com', raw_user_meta_data: {} } };
    const res = await post(body, 'v1=deadbeef');

    expect(res.status).toBe(401);
    expect(sync.execute).not.toHaveBeenCalled();
  });
});
