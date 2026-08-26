import { join } from 'path';

import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ThrottlerModule, seconds } from '@nestjs/throttler';
import type { Request, Response } from 'express';

import { ApplicationsModule } from './modules/applications/applications.module';
import { AuthModule } from './modules/auth/auth.module';
import { ChatsModule } from './modules/chats/chats.module';
import { JobsModule } from './modules/jobs/jobs.module';
import { UsersModule } from './modules/users/users.module';
import { TelegramModule } from './modules/telegram/telegram.module';
import { SharedInfrastructureModule } from './shared/infrastructure/shared-infrastructure.module';

function parseCookies(header: string | undefined): Record<string, string> {
  if (!header) return {};
  return Object.fromEntries(
    header.split(';').map((pair) => {
      const idx = pair.indexOf('=');
      return [pair.slice(0, idx).trim(), decodeURIComponent(pair.slice(idx + 1).trim())];
    }),
  );
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Named buckets used by @Throttle on the abusable mutations. Applied per
    // resolver rather than globally: a global limit would also cover the read
    // traffic that server components generate on every page render.
    ThrottlerModule.forRoot([
      { name: 'uploads', ttl: seconds(60 * 60), limit: 20 },
      { name: 'messaging', ttl: seconds(60), limit: 30 },
      { name: 'applications', ttl: seconds(60 * 60), limit: 30 },
      { name: 'session-transfer', ttl: seconds(60), limit: 30 },
    ]),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'apps/api/src/schema.gql'),
      sortSchema: true,
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      context: (ctx: {
        req?: Request;
        res?: Response;
        connectionParams?: Record<string, unknown>;
        extra?: { request?: { headers?: Record<string, string> } };
      }) => {
        if (ctx.req) return { req: ctx.req, res: ctx.res };

        const request = ctx.extra?.request;
        const cookies = parseCookies(request?.headers?.cookie);

        // A cross-origin WebSocket handshake carries no cookies (the browser only
        // sends them same-site), so graphql-ws clients authenticate by passing the
        // access token in connectionParams. Fold it into the cookie slot so the
        // auth guard keeps a single way of finding the token.
        const authToken = ctx.connectionParams?.authToken;
        if (!cookies['sb-access-token'] && typeof authToken === 'string') {
          cookies['sb-access-token'] = authToken;
        }

        return { req: { headers: request?.headers ?? {}, cookies } };
      },
      subscriptions: { 'graphql-ws': true },
    }),
    SharedInfrastructureModule,
    UsersModule,
    AuthModule,
    JobsModule,
    ApplicationsModule,
    ChatsModule,
    TelegramModule,
  ],
})
export class AppModule {}
