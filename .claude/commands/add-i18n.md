---
description: Add a localized UI string to both dictionaries (en + uk) and wire it up correctly.
---
Add and use this localized string: $ARGUMENTS

MedBoard never hardcodes user-facing strings. Do this:

1. Choose a sensible key path (`section.key`) consistent with existing groupings in the dictionaries.
2. Add the key to `apps/web/src/i18n/dictionaries/en.ts` — this is the **source** dictionary. The `Dictionary` type derives from it.
3. Add the **same key** to `apps/web/src/i18n/dictionaries/uk.ts` with the Ukrainian translation. A missing uk key is a TypeScript error, so this is required. If unsure of the translation, add a best-effort value and flag it for review.
4. In the component, use it: `const { t } = useI18n();` then `t('section.key')`. Replace any hardcoded literal at the target location.
5. If the string is an error message, route it through the error-mapping helpers (`authErrorKey` → `authErrors.*`, or `getErrorMessage`) rather than rendering it directly.
6. Run `pnpm lint` (and `pnpm test:web` if a spec asserts the text) to confirm types and conventions hold.

Report the key added, both dictionary files, and where it's now used.
