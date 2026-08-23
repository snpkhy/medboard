# CI/CD — how code reaches production

> The current web deployment is Cloudflare Workers/OpenNext; see
> [deploy-cloudflare.md](deploy-cloudflare.md) for setup.

Deployment used to be whatever Render and Vercel decided to do with a Git push:
both platforms watched `main` directly, so a red CI run did not stop a release.
This document describes the pipeline that replaced that, and the one-time
platform setup it depends on.

## The pipeline

```
pull_request ──► ci.yml
                 └─ quality.yml   lint · test · build · e2e
                 security.yml     secret scan · dependency audit (advisory)
                       │
                       └──► merge allowed only if these are green (branch ruleset)

Run workflow ──► deploy.yml   ⏸ manual trigger — nothing else starts this
                 ├─ quality.yml           ─┐ same gates, re-run on main as it is now
                 ├─ security.yml          ─┤
                 ├─ preflight             ─┘ credentials present and actually valid
                 ├─ migrate                  prisma migrate deploy
                 ├─ deploy-api               Render API, pinned to this exact SHA
                 ├─ smoke-api                health · GraphQL · no stack-trace leak
                 ├─ deploy-web               vercel build + deploy --prebuilt
                 └─ smoke-web                Playwright against the live URL
```

Four properties are deliberate:

- **`deploy.yml` has no `push` trigger.** Merging to `main` ships nothing; a
  release is always someone opening Actions → Deploy → Run workflow. See
  [the note on approvals](#a-note-on-the-manual-trigger) for why it is done this
  way rather than with a required-reviewer approval step.

- **`deploy-web` needs `smoke-api`.** `/jobs` and `/profile` are server components
  that await the API. Shipping a frontend against a dead API does not produce a
  degraded page, it produces a blank one — so the web deploy never starts unless
  the API is verified alive.
- **`concurrency: cancel-in-progress: false`.** A deploy killed between `migrate`
  and `deploy-api` leaves the schema ahead of the running code.
- **The gates re-run on `main`.** A merge commit is a combination no PR ever
  tested, especially with several PRs open at once. Pressing the button is not a
  claim that the tree is green — the gates still decide that.
- **`preflight` runs before anything is touched.** It checks every secret and
  variable is present, that the URLs are well-formed, and that the Render and
  Vercel credentials actually resolve — not just that they are non-empty. A
  revoked token or an id copied from the wrong service otherwise first shows up
  as a curl error in `deploy-api`, after `migrate` has already changed the
  database.

### A note on the manual trigger

The conventional way to put a human in the loop is a GitHub environment with
**required reviewers**: the run starts automatically on merge, then parks until
someone clicks Approve. That is the nicer flow, and it is what this pipeline was
originally written against.

It is not available here. Deployment protection rules need GitHub Pro on a
private repository; on the current plan the environment settings page offers
deployment branch rules, secrets and variables, and no protection rules at all.

A manual trigger gets the same guarantee — nothing reaches production without a
deliberate human act — without depending on the plan. If the repo ever moves to
Pro or an org, the better version is a small change: add `push: [main]` back,
and reintroduce an `approval` job that references an environment with required
reviewers, with `migrate` depending on it instead of on the gates.

### Migrations are now automated — and that has a rule attached

`migrate` runs before `deploy-api`, so for the length of the API build the **new
schema is live in front of the old code**. Every migration must therefore be
expand/contract:

| Release | Safe                                             | Not safe                                                           |
| ------- | ------------------------------------------------ | ------------------------------------------------------------------ |
| N       | add a nullable column, add a table, add an index | drop a column, rename a column, add a `NOT NULL` without a default |
| N+1     | drop what release N stopped using                | —                                                                  |

A rename is two releases: add the new column and write to both, then delete the
old one once nothing reads it. This is the price of not deploying migrations by
hand, and it is worth paying — but it is not optional.

## One-time setup

### 1. Stop the platforms from deploying themselves

Nothing below matters until this is done. Both platforms currently build
straight off the Git push.

**Render** — Dashboard → the API service → Settings → Build & Deploy →
**Auto-Deploy: Off**.

**Vercel** — Project → Settings → **Build and Deployment** → scroll to the bottom
→ **Ignored Build Step** → _Custom_. (It is not under Settings → Git, despite
being a Git-behaviour setting.)

```sh
[ "$VERCEL_ENV" = "production" ] && exit 0 || exit 1
```

Exit code `0` means "skip this build". So production builds from Git are
skipped, and **preview deployments on pull requests keep working** — which is
what PR review depends on. Deploys made through the Vercel CLI ignore this
setting entirely, so `deploy.yml` is unaffected.

### 2. GitHub environments

Settings → Environments → **New environment** → `production-deploy`. Then, on
its configure page, set **Deployment branches and tags** from _No restriction_
to _Selected branches and tags_ and add a rule for `main`.

That branch rule is the part that matters for security: a run dispatched from
any other branch cannot read the secrets below, even if someone edits the
workflow file in a PR.

> **Leave the existing `Production` and `Preview` environments alone.** The
> Vercel GitHub integration created them and uses them for its own deployment
> records. Ours is deliberately named differently: reusing `Production` would
> both entangle the two and depend on how GitHub matches environment-name case.

There is no second, approval-only environment — see
[A note on the manual trigger](#a-note-on-the-manual-trigger).

**Secrets** (`production-deploy`):

| Secret                    | Where to get it                                                                                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `MIGRATIONS_DATABASE_URL` | Supabase → Connect → **session pooler**, port 5432. Not the transaction pooler (6543) — it has no prepared statements and cannot run migrations |
| `RENDER_API_KEY`          | Render → Account Settings → API Keys                                                                                                            |
| `RENDER_SERVICE_ID`       | the `srv-…` id in the service's dashboard URL                                                                                                   |
| `VERCEL_TOKEN`            | Vercel → Account Settings → Tokens. **Scope must be the account/team, not a project** — see below                                               |
| `VERCEL_ORG_ID`           | `vercel link` locally, then read `.vercel/project.json`. Starts with `team_`                                                                    |
| `VERCEL_PROJECT_ID`       | same file. Starts with `prj_`                                                                                                                   |

**Variables** (`production-deploy`) — public URLs, so not secrets:

| Variable       | Value                            |
| -------------- | -------------------------------- |
| `API_BASE_URL` | `https://<service>.onrender.com` |
| `WEB_BASE_URL` | `https://<app>.vercel.app`       |

Both without a trailing slash and with an `https://` scheme — the `preflight`
job rejects anything else, because a trailing slash silently breaks URL joining
in the smoke scripts rather than failing loudly.

#### The Vercel token must not be project-scoped

Vercel's token dialog offers a **project** as a scope, which looks like the
right least-privilege answer. It does not work for deploying:

| Command                 | With a project-scoped token                |
| ----------------------- | ------------------------------------------ |
| `vercel whoami`         | `User not found` — it has no user identity |
| `vercel pull` / `build` | `Could not retrieve Project Settings`      |

Neither message points at the token's scope, so both read like a wrong id or a
revoked credential. Pick the account/team as the scope. Verify locally before
saving the secret — it takes seconds and the CI round trip does not:

```bash
pnpm dlx vercel@latest pull --yes --environment=production --token=<token>
```

### 3. Branch ruleset on `main`

First check **Settings → Branches** for a leftover classic protection rule.
Classic rules and rulesets both apply, and the strictest wins — a forgotten
"require 1 approval" there will keep blocking merges no matter what the ruleset
says, which is confusing to debug.

Settings → Rules → Rulesets → New branch ruleset. Target `main`, enforcement
**Active**, bypass list **empty** (an escape hatch you can use without thinking
is not a gate).

- ✅ Restrict deletions
- ✅ Block force pushes
- ✅ Require a pull request before merging
  - Required approvals: see the note below
  - ✅ Require conversation resolution before merging
- ✅ **Require status checks to pass** — the one that actually matters. Without
  it the ruleset enforces process (a PR exists) but not correctness: a branch
  with failing tests still merges.
  - ✅ Require branches to be up to date before merging
  - Add these three:
    - `quality / Lint · Test · Build`
    - `quality / E2E (Playwright)`
    - `Secret scan (TruffleHog)`

**Use the picker's search rather than typing those names** — type a fragment
(`Lint`, `E2E`, `Secret`) and select from the suggestions. Two reasons:

- The names contain `·` (U+00B7), which is awkward to type correctly.
- The suggestion list contains **stale entries** from checks that no longer
  exist. Searching `Lint` currently offers both `Lint · Test · Build` — the job
  name from before `quality.yml` was extracted — and the live
  `quality / Lint · Test · Build`. Picking the dead one is silent: it requires a
  check nothing reports, and the branch simply never becomes mergeable.

Note the name has no workflow prefix. GitHub's pull request UI displays these as
`CI / quality / Lint · Test · Build`, but the `CI /` part is presentation only —
the check run's actual name is what the picker shows.

Renaming the `quality` job id in `ci.yml`, or a job name in `quality.yml`,
changes these strings and quietly breaks the requirement. After any such rename,
open a throwaway PR and confirm the checks still show as **Required**.

`Dependency audit (advisory)` is deliberately not in the list; see
[What is not gated yet](#what-is-not-gated-yet).

**Do not enable `Require linear history`.** It forbids merge commits, and this
repository's `main` is built from them — every PR lands as "Merge pull request
#N". Turning it on removes the "Merge pull request" button and leaves only
squash and rebase. That is a change of workflow, not a safety control; pick it
deliberately if you want it, not as part of hardening.

> **Solo maintainer:** GitHub does not let you approve your own pull request, so
> "Required approvals: 1" locks you out of your own repository — the PR shows
> "Merging is blocked" with no way to satisfy it except ticking "Merge without
> waiting for requirements to be met". A gate you bypass on every merge is worse
> than no gate, because it trains you to tick the box without reading it.
>
> Set required approvals to **0**. You still get "no direct pushes to `main`",
> mandatory green checks, and a diff to read before merging — the bulk of the
> protection. Starting the deploy by hand is what gives you the final say, and
> that step is entirely yours. Raise it to 1 the day someone else joins.

### 4. First run

1. Merge this branch.
2. Actions → **Deploy** → **Run workflow** → branch `main`.
3. Follow `quality` + `security` + `preflight` → `migrate` → `deploy-api` →
   `smoke-api` → `deploy-web` → `smoke-web`.

### How to tell nothing shipped

A pull request page says nothing about production — "This branch was
successfully deployed / 1 active deployment" is Vercel's **Preview**, and
_Show environments_ confirms it. Production has exactly one source of truth,
and three independent places to verify it:

| Where                                    | Expected when nothing shipped     |
| ---------------------------------------- | --------------------------------- |
| GitHub → Actions → **Deploy**            | no runs — it is dispatch-only     |
| Render → the service → **Deploys**       | no new deploy (Auto-Deploy off)   |
| Vercel → **Deployments**, filter to Prod | only Preview (Ignored Build Step) |

Merging cannot deploy: three separate mechanisms prevent it.

#### Never mark a Vercel variable "Sensitive"

Vercel's variable editor has a **Sensitive** toggle that permanently hides the
value. Sensitive variables are write-only: Vercel's own builder can read them,
`vercel pull` cannot. Since `deploy-web` builds off-platform, any variable the
build needs must not carry that flag.

None of this project's Vercel variables should: `NEXT_PUBLIC_*` are inlined into
the browser bundle by definition, and `API_INTERNAL_URL` is the API's public URL,
visible in every network request. The flag hides them from you in the dashboard
and from nobody else. Real server-side secrets
(`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_WEBHOOK_SECRET`) live on Render and must
never be added to the Vercel project at all.

The two failure modes are very different, and the dangerous one is quiet:

| Variable                        | Off-platform build result                                                      |
| ------------------------------- | ------------------------------------------------------------------------------ |
| `API_INTERNAL_URL`              | `Invalid rewrite found` — loud, but names neither the variable nor the cause   |
| `NEXT_PUBLIC_SUPABASE_URL`      | **build succeeds**, placeholder baked into the bundle, auth dead in production |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same                                                                           |
| `NEXT_PUBLIC_API_WS_URL`        | same — chat and subscriptions dead                                             |

The `Pulled environment is usable` step in `deploy-web` checks for this after
`vercel pull` and before the build, so the silent case fails loudly instead of
shipping.

Un-marking Sensitive requires **re-entering the value** — the editor cannot
prefill what it cannot read, and saving the empty form wipes the variable.

#### Building off-platform has two more traps

`vercel build` runs on the GitHub runner, not on Vercel, and two things that
Vercel's own builder provides are then missing:

- **pnpm.** The CLI shells out to the package manager it detects from the
  lockfile. Without `pnpm/action-setup` in the job it fails with
  `spawn pnpm ENOENT`, which reads like a Vercel problem rather than a missing
  tool on the runner.
- **`process.env.VERCEL`.** `next.config.js` uses it as the only switch between
  a standalone server bundle and the serverless output Vercel can route:

  ```js
  if (process.env.VERCEL) return undefined; // else 'standalone'
  ```

  Off-platform it is unset, so the build emits standalone, Vercel deploys it
  successfully, and **every path returns a 404** — the failure 534e294 fixed.
  `deploy-web` therefore sets `VERCEL: '1'` by hand. `smoke-web` would catch it
  anyway, but after the bad deploy is already live.

If `deploy-web` still fails inside `vercel build`, the likely cause is that the
CLI cannot reproduce the dashboard's monorepo build settings. Fallback: drop
`--prebuilt` and let Vercel build server-side —

```yaml
- name: Deploy
  run: vercel deploy --prod --token=${{ secrets.VERCEL_TOKEN }}
```

— and delete the separate `Build` step. This is slightly weaker (the artifact
that ships is not the one CI produced) but it is a working deploy.

## Day-to-day

```
branch → PR → CI green → Vercel preview to click through → merge
       → Actions → Deploy → Run workflow → live
```

Merging and releasing are separate acts. Several PRs can land on `main` and ship
together in one run, which is usually what you want — but it also means `main`
can sit ahead of production, so check what you are shipping before pressing the
button.

Preview deployments are the manual half of "review the app": every PR gets a
real URL with the real backend behind it. The automated half is the gate list
above.

## Rollback

Not automated, on purpose: auto-rollback has to identify the previous good
deploy on two platforms, and getting that wrong turns one bad release into two.
The job ordering already contains most of the damage — a failed `smoke-api`
means the web app was never updated at all.

- **API**: Render → the service → Deploys → last `live` deploy → _Redeploy_
- **Web**: Vercel → Deployments → previous production deployment → _Promote to Production_
- **Schema**: if the failure was after `migrate`, the database is already
  migrated. Fine if the migration was expand/contract, otherwise revert it
  before redeploying.

`deploy.yml` prints these steps into the job summary on any failure.

## What is not gated yet

One check runs but cannot fail the build:

| Check                                  | Why it is advisory                                                                                     | To promote                                                                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `pnpm audit --prod --audit-level=high` | 20 high advisories, all transitive under `next@14` (postcss and friends) — unfixable without upgrading | merge the Next 15 Dependabot PR, re-check, then drop `continue-on-error` in `security.yml` and add the check to the ruleset |

Leaving it visible-but-advisory is intentional: a gate that everyone routinely
bypasses teaches people to ignore red, which is worse than no gate. Fix the
underlying advisories and it becomes a real gate; do not just delete it.

> `pnpm format:check` used to be advisory here for a reason worth remembering:
> the repository had **no `.prettierrc` at all**, so Prettier fell back to its
> own defaults (double quotes, width 80) while the code was written with single
> quotes at ~100 columns. 402 files "failed" a check that was really just
> misconfigured. Adding the config and reformatting once turned it into a gate.

Worth adding later, in rough order of value:

- run the e2e suite against the **Vercel preview URL** on PRs — today's e2e boots
  `next dev`, so it tests a different build than the one that ships
- `anthropics/claude-code-action` on PRs, driving the existing `code-reviewer`
  and `security-reviewer` agents over the diff
- an ESLint rule for hardcoded user-facing strings, so missing `t('…')` calls are
  caught mechanically rather than by eye
- Lighthouse CI budgets against the preview URL
