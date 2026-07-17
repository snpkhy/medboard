---
description: Scaffold a feature end to end following MedBoard DDD (API) + FSD (web)
---

# Workflow: New feature

Respect the architecture in root `AGENTS.md`. Use the matching playbook(s):
- API work → `.claude/skills/add-api-feature/SKILL.md`
- Web work → `.claude/skills/add-web-feature/SKILL.md`
- DB changes → `.claude/skills/prisma-migration/SKILL.md`
- Tests → `.claude/skills/write-unit-test/SKILL.md`
- Any UI copy / errors → `.claude/skills/i18n-and-errors/SKILL.md`

Steps:
1. Clarify scope and which bounded context(s) it touches (auth, users, jobs,
   applications, chats). Cross-context access goes through repositories/ids only.
2. **API (if needed):** domain → application (use-case) → infrastructure (Prisma
   repo + mapper) → presentation (resolver + types) → wire in `<context>.module.ts`.
   Never hand-edit `apps/api/src/schema.gql` (regenerate). DB via `pnpm prisma:migrate`.
3. **Web (if needed):** add a `ui-kit` primitive or `widget` (folder =
   `Component.tsx` + `styled.ts` + `index.ts` named export), fetch via `lib/api/*`,
   forms with react-hook-form + zod, localize every string (`t()` + en/uk keys),
   handle errors via `getErrorMessage` / `authErrorKey`.
4. Add tests (`*.spec.ts(x)`). Run `pnpm lint && pnpm test && pnpm build` before done.
