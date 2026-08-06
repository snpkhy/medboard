---
name: prisma-migration
description: >-
  Safely change the MedBoard database schema with Prisma: edit schema.prisma, create
  a dev migration, review the generated SQL, regenerate the client, and update
  mappers/entities. Use when asked to "add a column/table/model", "change the DB
  schema", "add an enum value", "rename a field", "add an index", or "write a
  migration" in apps/api.
---

# Prisma migration (MedBoard API)

Schema: `apps/api/prisma/schema.prisma`. Migrations:
`apps/api/prisma/migrations/<timestamp>_<name>/`. All commands run from the repo
root and already point at the schema via the `--schema` flag baked into the pnpm
scripts.

Commands (from `package.json`):
- `pnpm prisma:migrate` -> `prisma migrate dev` (DEV: creates + applies a migration)
- `pnpm prisma:generate` -> regenerates the client
- `pnpm prisma:migrate:deploy` -> `prisma migrate deploy` (PROD/CI only)
- `pnpm prisma:migrate:reset` -> drops & recreates the dev DB (DESTRUCTIVE)
- `pnpm prisma:studio` -> visual DB browser

## Steps

### 1. Edit `apps/api/prisma/schema.prisma`
Add/modify the model, field, enum, or index. Follow the existing style (enums like
`UserRole`, `EmploymentType`, `JobStatus` are at the top; models below). For a new
model include `id`, `createdAt @default(now())`, `updatedAt @updatedAt`, and relations
mirroring existing models.

### 2. Create the dev migration
```
pnpm prisma:migrate
```
Prisma prompts for a name — use snake_case describing the change (matches the repo
convention, e.g. `certificates_and_saved_jobs`, `saved_job_jobid_index`). This writes
a new folder under `apps/api/prisma/migrations/` and applies it to your dev DB.

### 3. Review the generated SQL
Open the new `migrations/<timestamp>_<name>/migration.sql` and read it before trusting
it. Confirm it does what you intended and check the hazards below.

### 4. Regenerate the client
`pnpm prisma:migrate` usually regenerates, but run `pnpm prisma:generate` explicitly if
types look stale. This updates `@prisma/client` types used across the API.

### 5. Update the domain-facing code
A schema change ripples through the DDD layers:
- Mappers: `apps/api/src/modules/<ctx>/infrastructure/persistence/*.mapper.ts`
  (`toDomain`) and the Prisma repository `save`/`upsert` data object (e.g.
  `prisma-job.repository.ts`) — map the new column both directions.
- Entity/VO: add props/getters in `domain/entities/*.entity.ts` (and its
  `draft`/`restore` factories) and any value object.
- GraphQL: if the field should be exposed, add it to the `@ObjectType`/`@InputType`
  and the resolver, then regenerate `schema.gql` by booting the API (see the
  `add-api-feature` skill). Never hand-edit `schema.gql`.

### 6. Verify
`pnpm prisma:generate` (clean), `pnpm test:api`, `pnpm lint`. Optionally
`pnpm prisma:studio` to eyeball the data.

## Hazards — call these out and handle deliberately
- **NEVER edit an already-committed migration** or change the DB by hand. The
  migration history is the source of truth; editing an applied migration corrupts it
  for everyone. To fix a mistake, create a NEW migration.
- **Adding a NON-NULL column to a table with existing rows** fails unless you provide a
  `@default(...)` or do it in two steps (add nullable + backfill + a follow-up
  migration that sets NOT NULL). Prefer a default or a nullable column.
- **Renames**: Prisma often generates DROP + ADD, which DELETES the old column's data.
  If you must preserve data, hand-write the migration SQL to use
  `ALTER TABLE ... RENAME COLUMN ...` instead (edit the SQL of the NEW, not-yet-applied
  migration before it is committed/deployed), then re-apply.
- **Dropping a column/table or removing an enum value** is data loss — confirm intent.
- **`prisma:migrate:reset` wipes the dev DB.** Use only locally when you accept losing
  dev data; never in prod.

## Prod / CI
Production applies committed migrations with `prisma migrate deploy`
(`pnpm prisma:migrate:deploy`) — it never generates migrations and never prompts. So the
migration you commit from dev is exactly what runs in prod; get it right in review.

## Checklist
- [ ] `schema.prisma` edited; migration created with a snake_case name.
- [ ] Generated `migration.sql` reviewed for data-loss / non-null / rename hazards.
- [ ] Client regenerated (`pnpm prisma:generate`).
- [ ] Mappers, entity factories/getters, and (if exposed) GraphQL types updated.
- [ ] No committed migration edited; DB not changed by hand.
- [ ] `pnpm test:api` + `pnpm lint` pass.

## Done when
The new migration applies cleanly, the client types are current, mappers/entities
round-trip the new field, existing data is preserved (or intended loss is confirmed),
and the change would deploy safely via `prisma migrate deploy`.
