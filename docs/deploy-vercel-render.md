# Deploying to Vercel + Render (free tier)

> Superseded for the web app by [deploy-cloudflare.md](deploy-cloudflare.md).
> This file is retained as the previous platform reference.

Web on Vercel, API on Render, Postgres/auth/storage on Supabase.

> This document covers **bringing the platforms up for the first time**. Once
> they exist, releases are driven by `.github/workflows/deploy.yml` and neither
> platform deploys on its own any more — see [`ci-cd.md`](ci-cd.md) for the
> pipeline, the required GitHub secrets, and the branch ruleset.

## Order to bring things up

The two services reference each other — the API needs `WEB_ORIGIN` (the Vercel URL)
and the web needs `API_INTERNAL_URL` (the Render URL) — so one of them starts with
a placeholder and gets corrected at step 5.

1. **Supabase**: collect the connection strings and keys, then apply migrations from
   your machine (see below) — nothing else creates the schema.
2. **Render Key Value** (Redis) *before* the API. `redis.service.ts` connects with
   `lazyConnect: false`, so an API without `REDIS_URL` will not boot at all.
3. **Render Web Service** (API), with `WEB_ORIGIN` set to the Vercel URL you intend
   to use. It only affects CORS, so a temporary value is fine.
4. **Vercel** (web) — the Render URL now exists, so `API_INTERNAL_URL` and
   `NEXT_PUBLIC_API_WS_URL` can be filled in properly.
5. **Back to Render**: correct `WEB_ORIGIN` to the real Vercel URL. Saving it
   triggers a redeploy, which closes the loop.
6. **Supabase → Authentication → URL Configuration**: Site URL and Redirect URLs.
   Sign-up links are broken until this is right.
7. **Keep-warm ping**, then **backup secrets** and one manual workflow run.

Auth cannot be tested end to end before step 6.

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

- **Connect** (button in the top bar, not Settings): copy the **session pooler**
  string (port 5432) for `DATABASE_URL` and the backup workflow. Direct connections
  are IPv6-only unless the IPv4 add-on is enabled, so they fail from many networks;
  the session pooler behaves the same but answers on IPv4. The transaction pooler
  (6543) is not usable for migrations — it has no prepared statements.
- `SUPABASE_JWT_SECRET` is not needed anywhere: token verification uses the
  project's public JWKS. Check it returns a key before deploying:
  `curl https://<ref>.supabase.co/auth/v1/.well-known/jwks.json`
- **Authentication → URL Configuration**: set *Site URL* to the Vercel URL and add
  it to *Redirect URLs*, plus `http://localhost:3000/auth/callback` for local work.
  A confirmation link pointing at a non-allow-listed URL silently redirects and
  looks like the link did nothing.
- Free plan limits worth watching: 500 MB database, **1 GB storage** (certificates
  are PDFs), 5 GB egress, no automated backups, project pauses after a week idle.

## 2. Render — API

New **Web Service** from the repo.

```
Build:       pnpm install --frozen-lockfile --prod=false && pnpm prisma:generate && npx nx build api
Start:       node dist/apps/api/main.js
Health check path: /api/docs
```

`--prod=false` is load-bearing: `NODE_ENV=production` is needed at runtime (it is
what stops Apollo attaching stack traces to error responses), but pnpm reads the
same variable at install time and skips devDependencies — which is where `prisma`
and `nx` live. Without the flag the build dies on `prisma: not found`.

### Turn Auto-Deploy off

Settings → Build & Deploy → **Auto-Deploy: Off**. Releases are triggered by
`deploy.yml` after the test gates pass; leaving Render watching the branch means
every merge ships regardless of CI. (Changing an environment variable still
triggers a redeploy — that is separate from Auto-Deploy and is what closes the
loop in step 5 above.)

### Migrations

Render's *pre-deploy command* — the usual place for `prisma migrate deploy` — is
**paid-plan only**, so nothing on Render runs migrations. The API does not create
its own schema, so deploying against an un-migrated database makes every query
fail.

For the **first** deploy, apply them from your machine:

```bash
DATABASE_URL='<supabase session pooler string, port 5432>' pnpm prisma:migrate:deploy
```

After that the `migrate` job in `deploy.yml` does it on every release, before the
API deploy. That ordering means the new schema is briefly live in front of the
old code, so migrations must be expand/contract — the rule is spelled out in
[`ci-cd.md`](ci-cd.md#migrations-are-now-automated--and-that-has-a-rule-attached).

Add a free **Key Value** instance for Redis. No persistence is fine here: the auth
cache has a 60 s TTL and chat pub/sub keeps no state.

Environment:

| Variable | Notes |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | **the API needs this too** — the JWT verifier builds the JWKS URL from it. The `NEXT_PUBLIC_` name makes it look web-only |
| `DATABASE_URL` | Supabase **session** pooler, port 5432. The API is one long-lived process, so it wants a session connection; the transaction pooler (6543) would additionally need `?pgbouncer=true` |
| `REDIS_URL` | the **Internal** URL from the Render Key Value instance, which only resolves inside the same region |
| `WEB_ORIGIN` | the full Vercel URL. **The API refuses to boot without it** (`main.ts`) |
| `SUPABASE_SERVICE_ROLE_KEY` | server-only. On a new project this is the `sb_secret_...` key |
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

### Block production builds from Git

Settings → **Build and Deployment** → bottom of the page → **Ignored Build Step**
→ *Custom*:

```sh
[ "$VERCEL_ENV" = "production" ] && exit 0 || exit 1
```

Exit `0` means "skip the build", so production deploys from a Git push stop
happening and `deploy.yml` becomes the only way to ship. **Preview deployments
on pull requests are unaffected** — they are what PR review runs against. CLI
deploys ignore this setting, which is how the workflow still gets through.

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
