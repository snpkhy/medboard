import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { UsersModule } from '../users/users.module';

import { SyncUserFromSupabaseUseCase } from './application/use-cases/sync-user-from-supabase.use-case';
import { AuthUserCache } from './infrastructure/cache/auth-user-cache.service';
import { SupabaseJwtVerifier } from './infrastructure/jwt/supabase-jwt.verifier';
import { supabaseAdminClientProvider } from './infrastructure/supabase/supabase-admin.client';
import { AuthController } from './presentation/auth.controller';
import { RolesGuard } from './presentation/guards/roles.guard';
import { SupabaseAuthGuard } from './presentation/guards/supabase-auth.guard';


@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [
    supabaseAdminClientProvider,
    SupabaseJwtVerifier,
    SyncUserFromSupabaseUseCase,
    AuthUserCache,
    {
      provide: APP_GUARD,
      useClass: SupabaseAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AuthModule {}
