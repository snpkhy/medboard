# GEMINI.md

**👉 The authoritative agent guide for this repo is [`AGENTS.md`](AGENTS.md). Read it first.**

This file exists so **Google Antigravity** and the **Gemini CLI** pick up project
context. To avoid drift, all real guidance lives in a single source of truth
(`AGENTS.md`) — this is only a pointer.

## Quick orientation

- **What it is:** MedBoard — a medical job board. Nx monorepo: NestJS API
  (GraphQL, DDD) + Next.js web (MUI), PostgreSQL + Redis, Prisma, Supabase auth.
- **Setup:** `pnpm install && pnpm prisma:generate`, then `pnpm docker:up`,
  `pnpm api`, `pnpm web`.
- **Before finishing:** `pnpm lint && pnpm test && pnpm build`.
- **Hard rules:** keep DDD/FSD architecture boundaries; don't hand-edit generated
  files (`schema.gql`, Prisma client); localize all user-facing strings via
  `t('...')`; never surface raw errors to users; DB changes via Prisma migrations.

Everything else — commands, layout, conventions, auth flow, error-handling
patterns, CI — is in [`AGENTS.md`](AGENTS.md). Section-scoped guides live in
`apps/api/AGENTS.md` and `apps/web/AGENTS.md` (enable **Settings → Agent → Load
nested AGENTS.md files**).

## Antigravity-native extras

- **Workflows** (`.agent/workflows/`): `review-security`, `new-feature`, `add-i18n`
  — step-by-step recipes you can run directly.
- **Rules** (`.agent/rules/`): supplementary always-on rules (playbooks pointer +
  security). Applied on top of `AGENTS.md`.
- **Playbooks**: the reusable skills in `.claude/skills/*/SKILL.md` are plain
  Markdown — open and follow the one matching the task (see the Playbooks table in
  `AGENTS.md`).
