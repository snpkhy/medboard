import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { SupabaseJwtVerifier } from '../../infrastructure/jwt/supabase-jwt.verifier';
import { SyncUserFromSupabaseUseCase } from '../../application/use-cases/sync-user-from-supabase.use-case';
import { USER_REPOSITORY, UserRepository } from '../../../../modules/users/domain/repositories/user.repository';
import { UserRole } from '../../../../modules/users/domain/value-objects/user-role.vo';
import { RedisService } from '../../../../shared/infrastructure/cache/redis.service';

interface RequestUser {
  id: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
}

const USER_CACHE_TTL_SECONDS = 60;
const userCacheKey = (id: string) => `auth:user:${id}`;

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwtVerifier: SupabaseJwtVerifier,
    private syncUserUseCase: SyncUserFromSupabaseUseCase,
    @Inject(USER_REPOSITORY) private userRepository: UserRepository,
    private redis: RedisService,
  ) {}

  private async getCachedUser(id: string): Promise<RequestUser | null> {
    try {
      const raw = await this.redis.client.get(userCacheKey(id));
      return raw ? (JSON.parse(raw) as RequestUser) : null;
    } catch {
      return null;
    }
  }

  private async cacheUser(user: RequestUser): Promise<void> {
    try {
      await this.redis.client.set(
        userCacheKey(user.id),
        JSON.stringify(user),
        'EX',
        USER_CACHE_TTL_SECONDS,
      );
    } catch {
      return;
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    let request;
    if (context.getType() === 'http') {
      request = context.switchToHttp().getRequest();
    } else {
      const gqlCtx = GqlExecutionContext.create(context);
      request = gqlCtx.getContext().req;
    }
    const token = request.cookies?.['sb-access-token'];

    if (!token) {
      throw new UnauthorizedException('No sb-access-token cookie found');
    }

    try {
      const payload = await this.jwtVerifier.verify(token);
      if (!payload.sub) throw new Error('JWT missing sub');

      const cached = await this.getCachedUser(payload.sub);
      if (cached) {
        request.user = cached;
        return true;
      }

      let user = await this.userRepository.findById(payload.sub);
      if (!user) {
        const meta = (payload.user_metadata ?? {}) as Record<string, unknown>;
        const rawRole = typeof meta.role === 'string' ? meta.role.toUpperCase() : undefined;
        const role = Object.values(UserRole).includes(rawRole as UserRole)
          ? (rawRole as UserRole)
          : UserRole.Doctor;

        await this.syncUserUseCase.execute({
          id: payload.sub,
          email: typeof payload.email === 'string' ? payload.email : '',
          role,
          firstName: typeof meta.firstName === 'string' ? meta.firstName : '',
          lastName: typeof meta.lastName === 'string' ? meta.lastName : '',
        });

        user = await this.userRepository.findById(payload.sub);
      }
      if (!user) {
        throw new UnauthorizedException('User not found in local database');
      }

      const requestUser: RequestUser = {
        id: user.id,
        email: user.email.value,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      };
      await this.cacheUser(requestUser);
      request.user = requestUser;

      return true;
    } catch (err) {
      console.error('Supabase token verification failed:', err);
      throw new UnauthorizedException('Invalid token');
    }
  }
}
