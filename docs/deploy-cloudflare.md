# Web deployment on Cloudflare

The web app is deployed to **Cloudflare Workers** with the OpenNext adapter.
It is not a static Cloudflare Pages export: MedBoard uses Next.js middleware,
server-side cookies, a Supabase callback route, and dynamic server-rendered
pages. Cloudflare's current Next.js guidance recommends Workers for this
runtime; Pages static export would remove those capabilities.

## Repository configuration

The migration is represented by:

- `apps/web/wrangler.jsonc` — Worker name, Node compatibility, and OpenNext assets;
- `apps/web/open-next.config.ts` — the Cloudflare adapter;
- `apps/web/package.json` — preview/deploy scripts;
- `.github/workflows/deploy.yml` — the gated production deployment.

OpenNext should be built on Linux. The local Windows build can compile Next.js,
but the standalone trace step may require symlink permissions; use GitHub Actions,
WSL, or Linux CI for the full Worker build.

## Cloudflare setup

1. Create a Worker named `medboard` (or change `name` in
   `apps/web/wrangler.jsonc`).
2. Create a Cloudflare API token with permission to deploy Workers and note the
   account ID.
3. Add these runtime variables in the Worker dashboard. Do not commit their
   values:

   - `API_INTERNAL_URL` — the public API origin plus `/api`;
   - `NEXT_PUBLIC_API_URL` — the same API URL;
   - `NEXT_PUBLIC_API_WS_URL` — the API WebSocket URL, if chat is enabled;
   - `NEXT_PUBLIC_SUPABASE_URL`;
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

   `NEXT_PUBLIC_*` values are public by design, but they are still required at
   build time because Next.js inlines them into the browser bundle. The deploy
   workflow supplies them from GitHub environment variables and
   `--keep-vars` preserves dashboard runtime variables during deployment.

4. Point the custom domain to the Worker and set `WEB_BASE_URL` to that final
   HTTPS URL without a trailing slash.
5. Add the final web URL and `/auth/callback` to Supabase Auth redirect URLs.
   Update the API's `WEB_ORIGIN` to the Cloudflare URL as well.

## GitHub `production-deploy` environment

Secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- the existing Render and migration secrets

Variables:

- `API_BASE_URL`
- `WEB_BASE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_API_WS_URL` (optional)

Run **Actions → Deploy → Run workflow**. The workflow runs the quality and
security gates, applies Prisma migrations, deploys and smoke-tests the Render
API, then builds and deploys the web Worker with OpenNext before the web smoke
test.

## Local verification

From a Linux/WSL shell, with the required web variables available:

```bash
cd apps/web
pnpm run preview
```

This runs the built app in the Workers runtime. Use `pnpm run deploy` only when
the Cloudflare credentials and production runtime variables are configured.
