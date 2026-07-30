# AGENTS.md — MedBoard

> **Single source of truth for AI coding agents** working in this repo (Codex,
> Antigravity, Claude Code, Cursor, and friends). `CLAUDE.md` and `GEMINI.md`
> are thin pointers to this file — edit guidance **here** to avoid drift.
> Human-facing docs live in [`README.md`](README.md) (UA) and [`docs/ADR.md`](docs/ADR.md).

MedBoard is a job board for medical professionals. Nx monorepo: **NestJS API
(GraphQL, DDD)** + **Next.js web (MUI, FSD-ish)**, PostgreSQL + Redis, Prisma,
auth via Supabase.

---

## 1. Golden rules (read before editing)

1. **Respect the architecture boundaries.**
   - API is **DDD**: `presentation → application → domain`; `infrastructure`
     implements domain interfaces. Dependencies always point **inward**. Never
     import Prisma, GraphQL, or Nest decorators into `domain/`.
   - Web is **feature-sliced**: `app/` (routes) → `widgets/` → `ui-kit/`, with
     `application/` (hooks/services), `domain/` (zod schemas), `lib/` (clients).
     A `ui-kit` component must not import from `widgets/` or `app/`.
2. **Bounded contexts talk only through their public API** (repository /
   application layer). Never import an entity from another context — pass an `id`.
3. **Do not hand-edit generated files:** `apps/api/src/schema.gql` (code-first
   GraphQL) and the Prisma client. Change the source, then regenerate.
4. **Schema changes go through migrations** — never edit the DB by hand and never
   edit an already-committed migration. `pnpm prisma:migrate`.
5. **User-facing strings are localized.** Never hardcode a display string in a
   component — add a key to `apps/web/src/i18n/dictionaries/{en,uk}.ts` and use
   `t('...')`. English (`en.ts`) is the source dictionary; every key must exist there.
6. **Never surface raw backend/Supabase errors to users.** Map them to friendly,
   localized messages — see §6.
7. **Secrets never leave `.env`.** Only `NEXT_PUBLIC_*` is safe in the browser
   bundle. Don't commit real keys; `.env.example` documents the shape.
8. **Match the surrounding code.** Named exports, `type`-only imports
   (`import { type X }`), `import/order` groups, no `console.log` (use
   `console.warn`/`error`), `eqeqeq`. Run lint before you finish.

---

## 2. Commands

```bash
pnpm install                 # deps (Node 22, pnpm 9)
pnpm prisma:generate         # generate Prisma client (needed before build/test)

pnpm api                     # dev API   → http://localhost:3001/graphql  (REST auth: /api, Swagger: /api/docs)
pnpm web                     # dev web   → http://localhost:3000
pnpm docker:up               # Postgres + Redis via docker-compose

pnpm lint                    # eslint across all projects (nx run-many)
pnpm test                    # unit + integration (jest)
pnpm test:web                # web only
pnpm test:api                # api only
pnpm build                   # build api + web
pnpm test:e2e                # Playwright e2e (web)

pnpm prisma:migrate          # create + apply a dev migration
pnpm prisma:studio           # inspect the DB
```

**Before opening a PR:** `pnpm lint && pnpm test && pnpm build` must pass.
Prefer scoped Nx runs while iterating (`npx nx test web --testPathPattern=...`).

---

## 3. Repository layout

```
apps/
  api/                 NestJS — DDD (see apps/api/AGENTS.md)
    prisma/schema.prisma   persistence schema + migrations
    src/modules/<context>/{domain,application,infrastructure,presentation}
    src/shared/            Entity/VO/AggregateRoot, PrismaService, RedisService
  web/                 Next.js + MUI (see apps/web/AGENTS.md)
    src/app/               App Router routes (+ error.tsx, not-found.tsx, loading.tsx)
    src/widgets/           composed feature UI (Component.tsx + styled.ts + index.ts)
    src/ui-kit/            reusable primitives (leaf components)
    src/application/       hooks & services (useSignIn, auth.service, useChat…)
    src/domain/            zod schemas (credentials…)
    src/lib/               api clients, graphql/supabase clients, errors, env
    src/i18n/              dictionaries (en source, uk) + I18nProvider
    src/theme/             MUI theme + color mode
libs/shared/types/     @medboard/shared-types — DTOs shared web↔api (see libs/shared/AGENTS.md)
docs/ADR.md            architecture decisions (why, not just what)
```

Bounded contexts: **auth** (Supabase guards/webhook, the only REST module),
**users**, **jobs**, **applications** (WIP), **chats** (WIP, graphql-ws + Redis).

---

## 4. Conventions

- **TypeScript everywhere**, strict eslint (`@typescript-eslint/strict`).
- **Tests:** `*.spec.ts(x)` next to the code; jest + Testing Library (web),
  jest + supertest (api). Add/adjust tests for behavior changes.
- **Web components:** one folder per component with `Component.tsx`, `styled.ts`
  (MUI `styled()` — no inline `sx` soup), `index.ts` barrel; export named.
- **State/data:** react-hook-form + zod for forms; graphql-request for data.
- **API auth:** everything is protected by the global `SupabaseAuthGuard`. Mark
  public endpoints with `@Public()`, roles with `@Roles('EMPLOYER')`, read the
  user via `@CurrentUser()`. Don't reinvent auth in resolvers.

---

## 5. Auth flow (Supabase) — mental model

1. Web signs the user up/in **directly against Supabase** (`supabase.auth.*`).
2. Supabase fires a webhook `POST /api/auth/webhook` → `SyncUserFromSupabaseUseCase`
   creates the local `User` (role from `raw_user_meta_data`).
3. Middleware stores the access token in an httpOnly cookie `sb-access-token`;
   the GraphQL client sends it (`credentials: 'include'`), `SupabaseAuthGuard`
   verifies the JWT. CORS is a specific origin (`WEB_ORIGIN`) + credentials — no wildcard.
4. **Passwords are never stored in our DB** — Supabase owns them.

---

## 6. Error messages (important — this is a product-quality area)

Users must never see raw Supabase/GraphQL/infra text. The pattern:

- **Auth errors** (Supabase): `lib/api/auth.ts` and the reset/forgot forms map
  the Supabase error through `lib/auth-errors.ts` → a stable i18n key
  (`authErrors.*`). Hooks/forms translate with `t(key)`. Add new cases to the
  `CODE_MAP` / `MESSAGE_RULES` in `lib/auth-errors.ts` and to both dictionaries.
- **GraphQL/data errors:** wrap in `getErrorMessage(err, t('some.fallback'))`
  (`lib/errors.ts`). It surfaces friendly backend business messages but **drops
  technical ones** (network, 5xx, Prisma, stack-like) in favor of the fallback.
- **Backend:** throw the right Nest exception with a **user-meaningful** message
  (e.g. `You can only apply to published jobs`). Keep infra/config detail in
  `InternalServerErrorException` (it gets masked before reaching the user).

When you add a flow that can fail, ask: *"what does the user see, and is it
clear and actionable in both en and uk?"*

---

## 7. CI / production safety

CI (`.github/workflows/`) runs on every PR: **lint · test · build · e2e**
(`quality.yml`, called by `ci.yml`), plus **security** (TruffleHog secret scan +
advisory `pnpm audit`). Dependabot (alerts + security updates) runs from repo
settings. Keep them green. If you add a package, run `pnpm install` so the
lockfile stays in sync (`--frozen-lockfile` is enforced). Never weaken a security
gate to make a PR pass — fix the finding or justify it in the PR.

**Production is gated.** `deploy.yml` is the only path to prod, and it is
**manually triggered** (Actions → Deploy → Run workflow) — merging to `main`
ships nothing. It re-runs every gate, then migrate → deploy API → smoke →
deploy web → smoke. Render Auto-Deploy and Vercel production Git builds are
switched off. Two consequences when writing code:

- **Migrations must be expand/contract.** `migrate` runs before the API deploy,
  so the new schema is briefly live in front of old code. Add nullable columns
  and new tables now; drop and rename in a later release.
- **Adding a check to `quality.yml` does not gate merges by itself** — the
  branch ruleset matches required checks by exact name and needs updating too.

Full setup and rationale: [`docs/ci-cd.md`](docs/ci-cd.md).

> CodeQL and GitHub's dependency-review need GitHub Advanced Security, which
> isn't available on this private personal repo — re-add them if the repo moves
> to an org with Advanced Security or goes public.

---

## 8. Playbooks (reusable skills — usable by every tool)

These Markdown playbooks live in `.claude/skills/` but are **plain files any agent
can open and follow** — not Claude-only. Claude Code auto-triggers them as Skills;
**Codex and Antigravity** read this AGENTS.md automatically, so when a task matches,
open and follow the file:

| When the task is… | Open and follow |
|---|---|
| Security / OWASP review of a change | `.claude/skills/security-review/SKILL.md` (+ `code-examples.md`, `references.md`) |
| Writing/reviewing/refactoring React in `apps/web` | `.claude/skills/react-best-practices/SKILL.md` (+ `examples.md`) |
| Adding an API use-case / resolver (DDD, 4 layers) | `.claude/skills/add-api-feature/SKILL.md` |
| Building a web component / widget / route (FSD) | `.claude/skills/add-web-feature/SKILL.md` |
| Adding UI copy or error handling | `.claude/skills/i18n-and-errors/SKILL.md` |
| Changing the DB schema | `.claude/skills/prisma-migration/SKILL.md` |
| Writing jest tests | `.claude/skills/write-unit-test/SKILL.md` |
| Refactoring UI without behavior change | `.claude/skills/safe-ui-refactoring/SKILL.md` |

Tool-native entry points that reference these same playbooks:
- **Claude Code** — `.claude/agents/`, `.claude/commands/` (auto).
- **Antigravity** — `.agent/workflows/` (recipes) + `.agent/rules/` (supplementary rules).
- **Cursor** — `.cursor/rules/*.mdc`.
- **Codex** — this `AGENTS.md` (root + nested) is the native mechanism; it walks
  from repo root to the working dir, so `apps/api/AGENTS.md` and `apps/web/AGENTS.md`
  apply automatically when you work there.

## 9. Gotchas

- `NEXT_PUBLIC_*` values are **inlined at build time** — changing them needs a rebuild.
- Regenerate Prisma (`pnpm prisma:generate`) after pulling schema changes or the API build fails.
- `schema.gql` is generated on API boot from resolvers/types — commit it, don't edit it.
- Two dictionaries must stay in sync: the `Dictionary` type is derived from `en.ts`,
  so a key present in `en.ts` but missing in `uk.ts` is a **type error** (good — it forces translation).
- e2e perf specs are gated behind `RUN_PERF=1` and excluded from CI e2e.
- Three Playwright suites, don't mix them up: `apps/web/e2e` (feature coverage,
  boots its own dev server, gates PRs), `apps/web/e2e-smoke` (post-deploy, needs
  `SMOKE_BASE_URL`, must stay tiny), and `perf.spec.ts` (local only).
