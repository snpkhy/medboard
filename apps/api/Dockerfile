# syntax=docker/dockerfile:1

# ─────────────── base ───────────────
# libc6-compat + openssl: required by Prisma's query engine on Alpine (musl).
FROM node:22-alpine AS base
WORKDIR /workspace
RUN apk add --no-cache libc6-compat openssl
RUN corepack enable

# ─────────────── deps ───────────────
# Install the full dependency tree (build needs dev deps too). Cached as long as
# the lockfile and prisma schema don't change.
FROM base AS deps
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
COPY apps/api/prisma ./apps/api/prisma
RUN pnpm install --frozen-lockfile || pnpm install

# ─────────────── build ───────────────
# Generate the Prisma client (musl engine, see binaryTargets) and bundle the API
# with Nx/webpack into dist/apps/api.
FROM base AS build
COPY --from=deps /workspace/node_modules ./node_modules
COPY . .
RUN pnpm exec prisma generate --schema=apps/api/prisma/schema.prisma
RUN pnpm exec nx build api --configuration=production

# ─────────────── runtime ───────────────
# Webpack externalizes node_modules (target: node), so the runtime image ships
# the installed dependencies alongside the bundle. The prisma CLI (in
# node_modules) is what the entrypoint uses to apply migrations on startup.
FROM node:22-alpine AS runtime
WORKDIR /app
RUN apk add --no-cache openssl
ENV NODE_ENV=production
# Own /app itself (not just its contents) as node: GraphQL code-first writes the
# generated schema under process.cwd() at boot, so the working dir must be
# writable by the unprivileged user.
RUN chown node:node /app
# Own the runtime files as the unprivileged `node` user (bundled in the image)
# so the container never runs as root. --chown sets ownership at copy time, no
# extra layer.
COPY --from=build --chown=node:node /workspace/dist/apps/api ./
COPY --from=build --chown=node:node /workspace/apps/api/prisma ./prisma
COPY --from=build --chown=node:node /workspace/node_modules ./node_modules
COPY --chown=node:node apps/api/docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh
USER node
EXPOSE 3001
# No HTTP health route, so check the port accepts TCP connections.
HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=10 \
  CMD node -e "require('net').connect(3001,'127.0.0.1').on('connect',()=>process.exit(0)).on('error',()=>process.exit(1))"
ENTRYPOINT ["./docker-entrypoint.sh"]
