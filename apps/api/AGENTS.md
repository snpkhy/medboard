# AGENTS.md — API (NestJS, DDD)

Scoped rules for `apps/api`. Read the root [`AGENTS.md`](../../AGENTS.md) first.

## Layering (dependencies point inward)

```
presentation  → application → domain
infrastructure ─────────────↑ (implements domain interfaces)
```

Each bounded context lives in `src/modules/<context>/` with four layers. `users`
is the reference implementation — copy its shape.

- **domain/** — pure business logic. Entities (`extends AggregateRoot`), value
  objects (`Email.create()` — immutable, validated), repository **interfaces** +
  DI tokens (`USER_REPOSITORY`), domain events. **No** Prisma/Nest/GraphQL imports here.
- **application/** — use-cases (`implements UseCase<In, Out>`), one scenario each
  (`CreateJobUseCase`). Injects repositories via tokens. DTOs are framework-free.
- **infrastructure/** — port implementations: `PrismaXRepository implements XRepository`,
  mappers (Prisma row ↔ domain entity), external adapters (storage, cache).
- **presentation/** — GraphQL resolver + `@ObjectType`/`@InputType` (auth uses a
  REST controller). Thin: delegate to use-cases.
- **`<context>.module.ts`** — wires it: `{ provide: USER_REPOSITORY, useClass: PrismaUserRepository }`.

## Rules

- **Never import an entity from another bounded context.** Reference by `id`;
  cross-context reads go through that context's repository/use-case.
- **Auth is global.** `SupabaseAuthGuard` protects everything. Use `@Public()`,
  `@Roles('EMPLOYER')`, `@CurrentUser()`. Don't check JWTs in resolvers.
- **`schema.gql` is generated** on boot from resolvers/types — commit it, don't edit it.
- **DB changes = Prisma migration.** Edit `prisma/schema.prisma`, then
  `pnpm prisma:migrate`. Never edit a committed migration or the DB by hand.
- **Errors:** throw the right Nest exception with a **user-meaningful** message
  (surfaced to the web via GraphQL). Keep infra/config detail inside
  `InternalServerErrorException` so it gets masked.
- **Tests:** `*.spec.ts` beside the code; swap real repos for in-memory fakes via
  the interface (that's the point of the token indirection). `pnpm test:api`.

## SOLID quick map

S = one use-case per scenario · O = extend domain, don't modify · L = Prisma repo
↔ in-memory repo interchangeable · I = narrow per-repository ports · D = application
depends on interfaces, wired in the module.
