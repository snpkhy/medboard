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
COPY --from=build /workspace/dist/apps/api ./
COPY --from=build /workspace/apps/api/prisma ./prisma
COPY --from=build /workspace/node_modules ./node_modules
COPY apps/api/docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh
EXPOSE 3001
ENTRYPOINT ["./docker-entrypoint.sh"]
