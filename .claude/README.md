# `.claude/` — Claude Code config for MedBoard

Repo-scoped agents, skills, and slash commands that encode MedBoard's
conventions so AI assistants stay inside the architecture boundaries.

> **Canonical guide:** root [`AGENTS.md`](../AGENTS.md) is the single source of
> truth for how this repo is built (DDD API, FSD web, i18n, error handling,
> migrations, lint rules). Everything here defers to it — edit guidance there to
> avoid drift.

## `agents/` — subagents (delegate focused work)
| Agent | Mode | Use for |
|-------|------|---------|
| `security-reviewer` | read-only | OWASP Top 10:2025 review of a diff/branch; confidence-labeled findings. Drives the `security-review` skill. Focus: access control/IDOR, `@Public()`, secrets, error leaks. |
| `ddd-implementor` | read/write | Implements features respecting DDD (API) + FSD (web); writes tests; runs lint/test; never hand-edits `schema.gql`/Prisma client; DB via migration. |
| `code-reviewer` | read-only | General review: correctness, DDD/FSD boundaries, i18n, error handling, test coverage, lint conventions. |
| `test-writer` | read/write | jest tests — Testing Library (web); supertest + in-memory repo fakes via DI token (api). |
| `refactoring-planner` | read-only | Proposes safe, incremental, boundary-respecting refactor step plans (no edits). |

## `commands/` — slash commands
| Command | Does |
|---------|------|
| `/review-security [path]` | Security review of the current diff/branch via the security-review skill approach. |
| `/new-feature <description>` | Scaffolds a feature end to end across DDD/FSD layers. |
| `/add-i18n <string/where>` | Adds a localized string to `en.ts` + `uk.ts` and wires up `t()`. |

## `skills/`
| Skill | Use when |
|-------|----------|
| `security-review` | Reviewing code for OWASP Top 10:2025 issues (`SKILL.md` + `code-examples.md` + `references.md`). The `security-reviewer` agent and `/review-security` build on it. |
| `react-best-practices` | Writing/reviewing/refactoring React components & hooks in `apps/web` (`SKILL.md` + `examples.md`). |
| `add-api-feature` | Adding a NestJS DDD use-case/resolver end to end across the four layers. |
| `add-web-feature` | Building a ui-kit primitive or widget and wiring it into a route the FSD way. |
| `i18n-and-errors` | Adding user-facing copy + error handling (`t()`, `getErrorMessage`, `authErrorKey`). |
| `prisma-migration` | Safely changing the DB schema with Prisma. |
| `write-unit-test` | Writing jest tests (Testing Library web / supertest + in-memory fakes api). |
| `safe-ui-refactoring` | Refactoring MUI/React UI without changing behavior. |

## How this maps to the repo
- **API** (`apps/api`): NestJS, code-first GraphQL, DDD —
  `modules/<context>/{domain,application,infrastructure,presentation}`, shared
  kernel in `shared/`. Auth is global via `SupabaseAuthGuard`.
- **Web** (`apps/web`): Next.js App Router, MUI, feature-sliced —
  `src/{app,widgets,ui-kit,application,domain,lib,i18n,theme}`.
- Generated files (`apps/api/src/schema.gql`, Prisma client) are never
  hand-edited; DB changes go through `pnpm prisma:migrate`.
