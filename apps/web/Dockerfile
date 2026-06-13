# syntax=docker/dockerfile:1

# ─────────────── base ───────────────
FROM node:22-alpine AS base
WORKDIR /workspace
RUN apk add --no-cache libc6-compat
RUN corepack enable

# ─────────────── deps ───────────────
FROM base AS deps
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile || pnpm install

# ─────────────── build ───────────────
# NEXT_PUBLIC_* values are inlined into the browser bundle AT BUILD TIME, so they
# must be available here as build args — passing them only at runtime has no
# effect on the client. Values are wired from docker-compose `build.args`.
FROM base AS build
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PRIVATE_STANDALONE=true
COPY --from=deps /workspace/node_modules ./node_modules
COPY . .
RUN pnpm exec nx build web --configuration=production

# ─────────────── runtime ───────────────
# Copy Next.js standalone output directly (NOT the build.js-mangled dist): it is
# self-contained — server.js + a node_modules tree whose internal pnpm symlinks
# are relative and resolve correctly once copied verbatim. The monorepo trace
# root is /workspace, so the server lands at apps/web/server.js.
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# Own /app and its contents as the unprivileged `node` user so the container
# runs non-root and Next can still write its runtime cache dir if needed.
RUN chown node:node /app
COPY --from=build --chown=node:node /workspace/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /workspace/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /workspace/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=5s --start-period=20s --retries=10 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "apps/web/server.js"]
