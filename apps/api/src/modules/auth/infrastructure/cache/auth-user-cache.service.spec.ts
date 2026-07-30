import { AuthUserCache, CachedAuthUser } from './auth-user-cache.service';

function makeCache(client: { get: jest.Mock; set: jest.Mock; del: jest.Mock }) {
  return new AuthUserCache({ client } as any);
}

const user: CachedAuthUser = {
  id: 'u1',
  email: 'u@example.com',
  role: 'DOCTOR',
  firstName: 'A',
  lastName: 'B',
};

describe('AuthUserCache', () => {
  describe('get', () => {
    it('parses and returns a cached user', async () => {
      const client = {
        get: jest.fn().mockResolvedValue(JSON.stringify(user)),
        set: jest.fn(),
        del: jest.fn(),
      };
      await expect(makeCache(client).get('u1')).resolves.toEqual(user);
      expect(client.get).toHaveBeenCalledWith('auth:user:u1');
    });

    it('returns null on a cache miss', async () => {
      const client = { get: jest.fn().mockResolvedValue(null), set: jest.fn(), del: jest.fn() };
      await expect(makeCache(client).get('u1')).resolves.toBeNull();
    });

    it('swallows redis errors and returns null', async () => {
      const client = {
        get: jest.fn().mockRejectedValue(new Error('redis down')),
        set: jest.fn(),
        del: jest.fn(),
      };
      await expect(makeCache(client).get('u1')).resolves.toBeNull();
    });
  });

  describe('set', () => {
    it('writes the serialized user with a TTL', async () => {
      const client = { get: jest.fn(), set: jest.fn().mockResolvedValue('OK'), del: jest.fn() };
      await makeCache(client).set(user);
      expect(client.set).toHaveBeenCalledWith('auth:user:u1', JSON.stringify(user), 'EX', 60);
    });

    it('swallows redis errors', async () => {
      const client = {
        get: jest.fn(),
        set: jest.fn().mockRejectedValue(new Error('down')),
        del: jest.fn(),
      };
      await expect(makeCache(client).set(user)).resolves.toBeUndefined();
    });
  });

  describe('invalidate', () => {
    it('deletes the cache key', async () => {
      const client = { get: jest.fn(), set: jest.fn(), del: jest.fn().mockResolvedValue(1) };
      await makeCache(client).invalidate('u1');
      expect(client.del).toHaveBeenCalledWith('auth:user:u1');
    });

    it('PROPAGATES redis errors (must not swallow)', async () => {
      const client = {
        get: jest.fn(),
        set: jest.fn(),
        del: jest.fn().mockRejectedValue(new Error('del failed')),
      };
      await expect(makeCache(client).invalidate('u1')).rejects.toThrow('del failed');
    });
  });
});
