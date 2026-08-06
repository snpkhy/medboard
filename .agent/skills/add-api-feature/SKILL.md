---
name: add-api-feature
description: >-
  Add a new NestJS DDD feature / use-case to the MedBoard API end to end across the
  four layers (domain, application, infrastructure, presentation), wire the module,
  expose a code-first GraphQL resolver, add tests, and regenerate the schema. Use
  when asked to "add an API feature", "create a use-case", "add a mutation/query",
  "build a new bounded context", or "add an endpoint" in apps/api.
---

# Add an API feature (NestJS + DDD)

MedBoard's API is an Nx/NestJS monorepo with code-first GraphQL and strict DDD.
Dependencies point INWARD: presentation -> application -> domain; infrastructure
implements domain interfaces. The reference modules are:

- `apps/api/src/modules/users` (auth uses a REST controller here)
- `apps/api/src/modules/jobs` (clean GraphQL CRUD — copy this shape)

Shared kernel lives in `apps/api/src/shared` (`AggregateRoot`, `ValueObject`,
`UseCase<In,Out>`, `DomainException`, `PrismaService`).

## Golden rules
- NEVER hand-edit `apps/api/src/schema.gql` — it is generated on boot.
- The domain layer imports NOTHING from Nest, Prisma, or GraphQL. Pure TS only
  (plus `@nestjs/common` decorators are tolerated in application use-cases).
- Cross-context reads go through an application PORT (see
  `jobs/application/ports/employer-directory.reader.ts`), never a direct import of
  another module's repository.

## Ordered steps

Pick a context name `<ctx>` (e.g. `reviews`). Work under
`apps/api/src/modules/<ctx>/`. If the DB needs new tables/columns first, run the
`prisma-migration` skill before writing the infrastructure layer.

### 1. Domain
- Value objects under `domain/value-objects/*.vo.ts` — extend `ValueObject<Props>`,
  private constructor, static `create(...)` that validates and throws
  `DomainException`, immutable getters. Model: `jobs/domain/value-objects/salary-range.vo.ts`.
- Entity/aggregate under `domain/entities/<name>.entity.ts` — `extends AggregateRoot<string>`,
  private constructor, static `draft(...)`/factory + static `restore(id, props)` for
  rehydration, behavior methods that enforce invariants (throw `DomainException`),
  getters only (no public setters). Model: `jobs/domain/entities/job.entity.ts`.
- Repository INTERFACE + DI token under `domain/repositories/<name>.repository.ts`:
  ```ts
  export interface ReviewRepository {
    findById(id: string): Promise<Review | null>;
    save(review: Review): Promise<void>;
  }
  export const REVIEW_REPOSITORY = Symbol('ReviewRepository');
  ```
- Optional domain events under `domain/events/*.event.ts` (see
  `users/domain/events/user-registered.event.ts`); raise via `this.addEvent(...)`.

### 2. Application
- One use-case per scenario under `application/use-cases/<verb>-<noun>.use-case.ts`,
  `@Injectable()`, `implements UseCase<Input, Output>`, inject the repo by token:
  ```ts
  constructor(@Inject(REVIEW_REPOSITORY) private readonly reviews: ReviewRepository) {}
  ```
  Export an `interface XInput` next to the class. Throw Nest exceptions
  (`BadRequestException`, `NotFoundException`, `ForbiddenException`) for user-facing
  input/authorization failures. Model: `jobs/application/use-cases/create-job.use-case.ts`.
- Cross-context data: define a port interface + token under `application/ports/`
  and implement it in infrastructure.

### 3. Infrastructure
- `infrastructure/persistence/<name>.mapper.ts`: `toDomain(row)` and (if needed)
  a `toPersistence` helper. Use `Entity.restore(...)` in `toDomain`. Model:
  `jobs/infrastructure/persistence/job.mapper.ts`.
- `infrastructure/persistence/prisma-<name>.repository.ts`: `@Injectable()`,
  `implements <Name>Repository`, inject `PrismaService`, use the mapper. Use
  `upsert` in `save` like `prisma-job.repository.ts`.

### 4. Presentation (GraphQL)
- `presentation/graphql/<name>.type.ts`: `@ObjectType()` classes; `registerEnumType(Enum, { name })`
  for each enum you expose. Model: `jobs/presentation/graphql/job.type.ts`.
- `presentation/graphql/<verb>-<noun>.input.ts`: `@InputType()` with `class-validator`
  decorators (`@IsString()`, `@MaxLength()`, `@IsEnum()`, `@IsOptional()`). Model:
  `jobs/presentation/graphql/create-job.input.ts`.
- `presentation/graphql/<ctx>.resolver.ts`: `@Resolver(() => XType)`, inject use-cases,
  `@Query`/`@Mutation` methods. Auth is GLOBAL via `SupabaseAuthGuard`; add
  `@Public()` for anonymous reads, `@Roles('EMPLOYER')` / `@Roles('DOCTOR')` to gate,
  and read the caller with `@CurrentUser() user: { id: string }`. Import decorators
  from `../../../auth/presentation/decorators/*`. Model: `jobs/presentation/graphql/jobs.resolver.ts`.

### 5. Wire the module
Create/extend `apps/api/src/modules/<ctx>/<ctx>.module.ts` and register EVERY
use-case, resolver, and the repo binding:
```ts
@Module({
  providers: [
    CreateReviewUseCase,
    ReviewsResolver,
    { provide: REVIEW_REPOSITORY, useClass: PrismaReviewRepository },
  ],
  exports: [REVIEW_REPOSITORY], // export only if another context needs it
})
export class ReviewsModule {}
```
Then add `ReviewsModule` to the root `apps/api/src/app.module.ts` imports (check
how `JobsModule` is registered there). Model: `jobs/jobs.module.ts`.

### 6. Tests
- Use-case spec (`*.use-case.spec.ts`): hand-build a `jest.Mocked<XRepository>` fake,
  `new UseCase(repo)`, assert behavior and that `repo.save` was called with the right
  aggregate. Model: `jobs/application/use-cases/create-job.use-case.spec.ts`.
- VO/entity specs colocated (`*.vo.spec.ts`, `*.entity.spec.ts`) — assert validation
  throws `DomainException`.
- Resolver / end-to-end via supertest when it earns its keep (see `write-unit-test` skill).

### 7. Regenerate schema
Run `pnpm api` (boot regenerates `schema.gql`) OR `pnpm build`, then confirm the new
types/operations appear in `apps/api/src/schema.gql`. Do NOT edit that file by hand.

### 8. Verify
`pnpm lint` and `pnpm test:api`.

## Checklist
- [ ] Domain has no Nest/Prisma/GraphQL imports.
- [ ] Repository is an INTERFACE + `Symbol(...)` token; Prisma impl bound in the module.
- [ ] One use-case per scenario, `implements UseCase<In,Out>`.
- [ ] Input validated with class-validator; enums registered with `registerEnumType`.
- [ ] Auth decorators applied (`@Public`/`@Roles`/`@CurrentUser`) correctly.
- [ ] Module providers list every use-case + resolver + repo binding; module imported in `app.module.ts`.
- [ ] Specs added; `schema.gql` regenerated (not hand-edited).

## Done when
`pnpm test:api` and `pnpm lint` pass, the new query/mutation is present in the
regenerated `apps/api/src/schema.gql`, and the feature is reachable through the
resolver with correct auth gating.
