---
description: Scaffold a feature end to end following MedBoard's DDD (API) and FSD (web) conventions.
---
Implement this feature: $ARGUMENTS

Delegate the build to the `ddd-implementor` subagent. Follow root `AGENTS.md` and match existing patterns. Plan across layers before writing.

**API (if backend work is needed)** — pick/confirm the bounded context under `apps/api/src/modules/<context>/{domain,application,infrastructure,presentation}`:
1. `domain/` — entity/value objects and the repository interface + DI token. No Prisma/GraphQL/Nest here.
2. `application/` — the use-case(s), including ownership/role checks (do not trust ids).
3. `infrastructure/` — Prisma implementation of the repository. If the DB changes, edit `apps/api/prisma/schema.prisma` then `pnpm prisma:migrate` + `pnpm prisma:generate` (never hand-edit migrations or the client).
4. `presentation/` — resolver/DTOs with `@Roles`/`@Public`/`@CurrentUser` as needed. GraphQL is code-first — regenerate; never hand-edit `schema.gql`.
5. Wire providers in `<context>.module.ts`.

**Web (if frontend work is needed)** — `apps/web/src/{app,widgets,ui-kit,domain,application,lib}`:
1. zod schema in `domain/`; data access in `lib/api/*` (graphql-request); hooks/services in `application/`.
2. Components as folders (`Component.tsx` + `styled.ts` + `index.ts` named export); `ui-kit` never imports `widgets`/`app`. Forms via react-hook-form + zod.
3. All user-facing strings localized: add keys to `apps/web/src/i18n/dictionaries/en.ts` AND `uk.ts`, use `t('section.key')`. Errors via `getErrorMessage`/`authErrorKey` — never raw.

**Finish:** add `*.spec.ts(x)` beside new code, then run `pnpm lint` and the relevant tests (`pnpm test:api` / `pnpm test:web`) and fix failures. Report changed files, any migration, and manual follow-ups. Do not run git unless asked.
