import { createHmac, timingSafeEqual } from 'crypto';

import { UserPublic } from '@medboard/shared-types';
import {
  Controller,
  Get,
  Post,
  Req,
  UnauthorizedException,
  Headers,
  Inject,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';

import {
  USER_REPOSITORY,
  UserRepository,
} from '../../../modules/users/domain/repositories/user.repository';
import { UserRole } from '../../../modules/users/domain/value-objects/user-role.vo';
import { RedisService } from '../../../shared/infrastructure/cache/redis.service';
import { SyncUserFromSupabaseUseCase } from '../application/use-cases/sync-user-from-supabase.use-case';
import { AuthUserCache } from '../infrastructure/cache/auth-user-cache.service';

import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { SessionTransferDto } from './dtos/session-transfer.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly syncUserUseCase: SyncUserFromSupabaseUseCase,
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    private readonly userCache: AuthUserCache,
    private readonly redis: RedisService,
  ) {}

  @Get('me')
  getMe(@CurrentUser() user: UserPublic): UserPublic {
    return user;
  }

  @Public()
  @Post('webhook')
  async handleWebhook(@Req() req: Request, @Headers('x-supabase-signature') signature: string) {
    const secret = process.env.SUPABASE_WEBHOOK_SECRET;
    if (!secret) throw new Error('SUPABASE_WEBHOOK_SECRET is not set');

    const hmac = createHmac('sha256', secret);
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;

    if (!rawBody) throw new UnauthorizedException('No raw body for webhook verification');

    const expectedSignatureHex = hmac.update(rawBody).digest('hex');

    const actualSignatureHex = signature.replace(/^v1=/, '');

    const expectedBuffer = Buffer.from(expectedSignatureHex, 'utf8');
    const actualBuffer = Buffer.from(actualSignatureHex, 'utf8');

    if (
      expectedBuffer.length !== actualBuffer.length ||
      !timingSafeEqual(expectedBuffer, actualBuffer)
    ) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const payload = JSON.parse(rawBody.toString('utf8'));

    if (payload.type === 'INSERT' || payload.type === 'UPDATE') {
      const record = payload.record;
      const rawRole = record.raw_user_meta_data?.role?.toUpperCase();
      const validRole = Object.values(UserRole).includes(rawRole)
        ? (rawRole as UserRole)
        : UserRole.Doctor;

      await this.syncUserUseCase.execute({
        id: record.id,
        email: record.email,
        role: validRole,
        firstName: record.raw_user_meta_data?.firstName || '',
        lastName: record.raw_user_meta_data?.lastName || '',
      });
      // Identity (email/role/name) may have changed — drop the stale cache so
      // the next request re-reads from the database.
      await this.userCache.invalidate(record.id);
    } else if (payload.type === 'DELETE') {
      const id = payload.old_record.id;
      await this.userRepository.delete(id);
      // Without this the cached user would keep passing the guard until its TTL
      // expires, granting a deleted account a window of authenticated access.
      await this.userCache.invalidate(id);
    }

    return { success: true };
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({ 'session-transfer': {} })
  @Post('session-transfer')
  async createSessionTransfer(@Body() body: SessionTransferDto) {
    // NX = only set if key does not already exist. Prevents an attacker from
    // overwriting legitimate tokens with their own (session fixation).
    await this.redis.client.set(
      `auth:transfer:${body.deviceId}`,
      JSON.stringify({
        accessToken: body.accessToken,
        refreshToken: body.refreshToken,
        code: body.code,
      }),
      'EX',
      60,
      'NX',
    );
    return { success: true };
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({ 'session-transfer': {} })
  @Get('session-transfer/:deviceId')
  async getSessionTransfer(@Param('deviceId', ParseUUIDPipe) deviceId: string) {
    const raw = await this.redis.client.get(`auth:transfer:${deviceId}`);
    if (!raw) return { found: false };

    await this.redis.client.del(`auth:transfer:${deviceId}`);
    return { found: true, data: JSON.parse(raw) };
  }
}
