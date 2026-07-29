# Deploying to Vercel + Render (free tier)

Web on Vercel, API on Render, Postgres/auth/storage on Supabase.

## Why the browser never calls the API directly

`sb-access-token` is a host-only `SameSite=Lax` cookie set by the web app
(`apps/web/src/middleware.ts`). `vercel.app` and `onrender.com` are both on the
[Public Suffix List](https://publicsuffix.org/list/), so a cookie can never be
shared between them — a browser request from the Vercel origin to the Render
origin carries no credentials and every authenticated query 401s.

Two mechanisms work around that, and both are already in the code:

| Transport | Mechanism |
| --- | --- |
| HTTP GraphQL | `/graphql` rewrite in `next.config.js` proxies to the API, so the browser stays same-origin and Next forwards the Cookie header |
| WebSocket | a rewrite cannot proxy WS, so `ws-client.ts` sends the access token in `connectionParams` and `app.module.ts` folds it into the cookie slot the auth guard reads |

Both disappear if web and API ever share one registrable domain
(`app.example.com` + `api.example.com`): then set `domain: '.example.com'` on the
cookie and the browser can talk to the API directly.

## 1. Supabase

Use the existing project — do **not** create a Postgres instance on Render (its
free database is deleted after 30 days).

- **Project Settings → Database**: copy both connection strings. The pooler one
  goes to the API (`DATABASE_URL`); the direct one goes to the backup workflow.
- **Authentication → URL Configuration**: set *Site URL* to the Vercel URL and add
  it to *Redirect URLs*, plus `http://localhost:3000/auth/callback` for local work.
  A confirmation link pointing at a non-allow-listed URL silently redirects and
  looks like the link did nothing.
- Free plan limits worth watching: 500 MB database, **1 GB storage** (certificates
  are PDFs), 5 GB egress, no automated backups, project pauses after a week idle.

## 2. Render — API

New **Web Service** from the repo.

```
Build:       pnpm install --frozen-lockfile && pnpm prisma:generate && npx nx build api
Pre-deploy:  pnpm prisma:migrate:deploy
Start:       node dist/apps/api/main.js
Health check path: /api/docs
```

Add a free **Key Value** instance for Redis. No persistence is fine here: the auth
cache has a 60 s TTL and chat pub/sub keeps no state.

Environment:

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` | Supabase pooler connection string |
| `REDIS_URL` | from the Render Key Value instance |
| `WEB_ORIGIN` | the full Vercel URL. **The API refuses to boot without it** (`main.ts`) |
| `SUPABASE_JWT_SECRET` | verifies access tokens |
| `SUPABASE_SERVICE_ROLE_KEY` | server-only |
| `SUPABASE_WEBHOOK_SECRET` | server-only |
| `NODE_ENV` | `production` — also stops Apollo attaching stack traces to error responses |
| `API_HOST` | `0.0.0.0` |

## 3. Vercel — web

Import the repo; the Next app is detected automatically.

| Variable | Notes |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public by design |
| `NEXT_PUBLIC_API_WS_URL` | `wss://<service>.onrender.com/graphql` |
| `API_INTERNAL_URL` | `https://<service>.onrender.com/api` — server-only, drives the `/graphql` rewrite |

**Never** set `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET` or
`SUPABASE_WEBHOOK_SECRET` here: the web app does not need them, and anything
prefixed `NEXT_PUBLIC_` is inlined into the client bundle.

`NEXT_PUBLIC_*` values are baked in at build time, so changing one requires a
redeploy, not just a restart.

## 4. Keep the API warm

Free Render services spin down after 15 minutes idle and take about a minute to
wake. `/jobs` and `/profile` are server components that `await` the API, so a cold
API blocks the entire first render — the visitor sees a blank page, not a slow
widget.

The free allowance is **750 instance hours per month** and a 31-day month is 744
hours, so one continuously running service fits — with roughly six hours to spare.
Ping `https://<service>.onrender.com/api/docs` every 10 minutes from an external
scheduler (cron-job.org, UptimeRobot).

Two constraints come with this:

- It only works while the API is the **only** free service in the workspace. A
  second one doubles the burn and Render suspends *all* free services for the rest
  of the month once the allowance is gone.
- Six hours of headroom is not a buffer. Watch the workspace usage page.

## 5. Backups

`.github/workflows/db-backup.yml` runs `pg_dump` nightly and uploads an encrypted
artifact. Set two repository secrets:

- `BACKUP_DATABASE_URL` — the **direct** Supabase connection string (the
  transaction pooler does not support what `pg_dump` needs).
- `BACKUP_PASSPHRASE` — a long random passphrase. Store it somewhere other than
  this repo; without it the dumps are unreadable.

Run it once manually via *Actions → Database backup → Run workflow* and confirm
the artifact appears. An untested backup is not a backup.

This covers Postgres only. Files in Supabase Storage (certificate PDFs) are not
included — worth a second job if uploads matter.

## Known limits of this setup

- **Vercel Hobby is non-commercial** per its terms. Monetising means moving to Pro.
- No automated Supabase backups on free; the workflow above is the stand-in.
- One API instance, no horizontal scaling. Redis pub/sub is already in place, so
  adding instances later will not break chat fan-out.
