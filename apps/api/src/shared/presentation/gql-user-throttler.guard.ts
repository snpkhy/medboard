import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard, ThrottlerLimitDetail } from '@nestjs/throttler';

/**
 * Throttles by authenticated user, not by IP.
 *
 * IP is the wrong key for this deployment: the browser reaches `/graphql` through
 * the web app's rewrite proxy, and server components call the API directly, so
 * effectively every HTTP request arrives from the host's egress addresses. Keying
 * on IP would lump all users together — one noisy account would rate-limit
 * everybody, while an attacker rotating accounts would not be limited at all.
 *
 * Requests without an authenticated user fall back to IP, which only affects
 * routes reachable before the auth guard runs.
 */
@Injectable()
export class GqlUserThrottlerGuard extends ThrottlerGuard {
  protected getRequestResponse(context: ExecutionContext) {
    if (context.getType<'graphql'>() === 'graphql') {
      const gqlCtx = GqlExecutionContext.create(context).getContext();
      // Subscriptions have no HTTP response object; throttling only guards
      // mutations, so a stub keeps the base class happy.
      return { req: gqlCtx.req, res: gqlCtx.res ?? {} };
    }
    return super.getRequestResponse(context);
  }

  protected async getTracker(req: Record<string, unknown>): Promise<string> {
    const user = req?.user as { id?: string } | undefined;
    if (user?.id) return `user:${user.id}`;

    const ip = (req?.ip as string) ?? 'unknown';
    return `ip:${ip}`;
  }

  protected async throwThrottlingException(
    _context: ExecutionContext,
    _detail: ThrottlerLimitDetail,
  ): Promise<void> {
    // Deliberately generic: the client maps 429 to a localized message, and the
    // limit itself is not worth advertising.
    throw new Error('Too many requests. Please slow down and try again shortly.');
  }
}
