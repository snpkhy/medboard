# AGENTS.md — Shared types

Scoped rules for `libs/shared`. Read the root [`AGENTS.md`](../../AGENTS.md) first.

`@medboard/shared-types` holds **DTOs and constants shared between web and api**
(e.g. `JobDetail`, `SPECIALIZATIONS`). It is the one place both apps may import from.

- **Keep it dependency-free and framework-agnostic** — plain TS types, enums, and
  constants only. No Nest/Next/Prisma/React imports, no runtime side effects.
- **Types here are a contract.** A change ripples into both apps at build time —
  update both sides and run `pnpm build` before committing.
- **Not a dumping ground.** Domain entities stay inside their bounded context
  (API `domain/`); only put something here when *both* apps genuinely need it.
- Import as `@medboard/shared-types` (path alias in `tsconfig.base.json`), never
  by relative path across app boundaries.
