---
description: Add a localized UI string the MedBoard way (en + uk) and wire up t()
---

# Workflow: Add i18n string / error message

Follow `.claude/skills/i18n-and-errors/SKILL.md`.

Steps:
1. Add the key under the right section in `apps/web/src/i18n/dictionaries/en.ts`
   (source dictionary) **and** `uk.ts`. The `Dictionary` type derives from `en.ts`,
   so a key missing in `uk.ts` is a TYPE error — add both.
2. Render it with `const { t } = useI18n(); t('section.key')`. For variables use
   `t('section.key', { count })` matching a `{count}` placeholder.
3. Never hardcode user-facing text in JSX.
4. For failures: data/GraphQL → `getErrorMessage(err, t('some.fallback'))`; Supabase
   auth → map via `authErrorKey(error)` → `authErrors.*` → `t(key)`. Never surface
   raw Supabase/GraphQL/infra text. Confirm it's clear and actionable in BOTH locales.
5. `pnpm test:web` and typecheck to confirm key parity.
