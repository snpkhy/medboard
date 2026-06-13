import { Injectable } from '@nestjs/common';

import { RedisService } from '../../../../shared/infrastructure/cache/redis.service';

export interface CachedAuthUser {
  id: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
}

const TTL_SECONDS = 60;
const cacheKey = (id: string) => `auth:user:${id}`;

@Injectable()
export class AuthUserCache {
  constructor(private readonly redis: RedisService) {}

  async get(id: string): Promise<CachedAuthUser | null> {
    try {
      const raw = await this.redis.client.get(cacheKey(id));
      return raw ? (JSON.parse(raw) as CachedAuthUser) : null;
    } catch {
      return null;
    }
  }

  async set(user: CachedAuthUser): Promise<void> {
    try {
      await this.redis.client.set(cacheKey(user.id), JSON.stringify(user), 'EX', TTL_SECONDS);
    } catch {
      return;
    }
  }

  async invalidate(id: string): Promise<void> {
    try {
      await this.redis.client.del(cacheKey(id));
    } catch {
      return;
    }
  }
}
