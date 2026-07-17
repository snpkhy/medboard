# CLAUDE.md

**👉 The authoritative agent guide for this repo is [`AGENTS.md`](AGENTS.md). Read it first.**

It's kept as a single source of truth so guidance never drifts between tools
(Claude Code, Codex, Antigravity, Cursor…). This file only adds Claude Code–specific
notes on top of it.

## Quick start

```bash
pnpm install && pnpm prisma:generate
pnpm docker:up          # Postgres + Redis
pnpm api                # http://localhost:3001/graphql
pnpm web                # http://localhost:3000
```

Before finishing any change: `pnpm lint && pnpm test && pnpm build`.

## Claude Code notes

- **Scoped guidance is auto-loaded.** When you work under `apps/api/` or
  `apps/web/`, Claude Code also loads that folder's `CLAUDE.md`/`AGENTS.md` —
  read the section-level rules there before editing.
- **Use subagents for fan-out.** For repo-wide searches or multi-file audits,
  prefer the `Explore`/`general-purpose` agents so the main thread stays focused.
- **Non-negotiables** (full list in `AGENTS.md` §1): keep DDD/FSD boundaries;
  never hand-edit `schema.gql` or Prisma-generated code; localize every
  user-facing string via `t('...')` in `apps/web/src/i18n`; never show raw
  Supabase/GraphQL errors — map them (see `AGENTS.md` §6); schema changes go
  through Prisma migrations; keep security CI gates green.
