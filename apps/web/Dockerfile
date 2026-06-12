# syntax=docker/dockerfile:1

# ─────────────── base ───────────────
FROM node:20-alpine AS base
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
# Next.js standalone output: server.js + a pruned node_modules are bundled into
# dist/apps/web by apps/web/build.js, so the runtime image stays slim.
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
COPY --from=build /workspace/dist/apps/web ./
EXPOSE 3000
CMD ["node", "server.js"]
