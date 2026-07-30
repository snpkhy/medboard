---
name: i18n-and-errors
description: >-
  Add user-facing text and error handling the MedBoard way: add en + uk i18n keys and
  render with t(); surface failures with getErrorMessage(err, t('fallback')) for
  data/GraphQL and authErrorKey -> authErrors.* for Supabase auth; never leak raw
  Supabase/GraphQL/infra text. Use when adding UI copy, wiring up error messages, a
  toast/alert, or translating strings in apps/web.
---

# i18n and error handling (MedBoard web)

Two hard rules:
1. **Never hardcode a user-facing string** — everything goes through `t()`.
2. **Never surface raw technical error text** — map it to a friendly, localized message.

## i18n

Dictionaries: `apps/web/src/i18n/dictionaries/en.ts` (SOURCE) and `uk.ts`.
The `Dictionary` type is derived from `en.ts`, so:
- Every key MUST exist in `en.ts`.
- A key in `en.ts` missing from `uk.ts` is a **TypeScript error** — that's the guardrail
  that keeps translations complete.

### Add a string
1. Add the key to the right nested section in `en.ts` (e.g. `common`, `nav`, `landing`,
   `jobForm`, `authErrors`).
2. Add the SAME key with the Ukrainian translation to `uk.ts`.
3. Use it in the component:
   ```ts
   import { useI18n } from '../../i18n/I18nProvider';
   const { t } = useI18n();
   // ...
   t('jobForm.createTitle')
   ```
4. Interpolation: put `{name}` placeholders in the string and pass vars:
   `t('jobs.resultCount', { count })` -> replaces `{count}`.

Translate EVERY visible string: labels, placeholders, button text, headings, empty
states, aria-labels, and error copy.

## Error handling

### Data / GraphQL errors -> `getErrorMessage`
From `apps/web/src/lib/errors.ts`:
```ts
import { getErrorMessage } from '../../lib/errors';
setError(getErrorMessage(err, t('jobForm.errCreate')));
```
It returns a friendly GraphQL business message (e.g. "Email already in use") when the
backend sent one, and otherwise DROPS technical text (fetch/network/prisma/500/stack
traces/HTML) and returns your localized `fallback`. Always pass a `t('...')` fallback.

### Auth (Supabase) errors -> `authErrorKey`
From `apps/web/src/lib/auth-errors.ts`:
```ts
import { authErrorKey } from '../../lib/auth-errors';
const key = authErrorKey(err);      // e.g. 'authErrors.invalidCredentials'
setErrorMessage(t(key));            // localized, clinician-friendly
```
It maps Supabase error codes/messages to a stable `authErrors.*` key and always returns
one (`authErrors.generic` for the unknown case). All the keys it can return already
exist under the `authErrors` section of `en.ts`/`uk.ts` — if you add a NEW auth key,
add it to the `AuthErrorKey` union and the `CODE_MAP`/`MESSAGE_RULES` in
`lib/auth-errors.ts`, plus both dictionaries.

### Backend side (if you also touch the API)
Throw the correct Nest exception with a user-meaningful message
(`BadRequestException('Provide both salaryMin and salaryMax')`). Keep infra/config
detail inside `InternalServerErrorException` — the message filter masks it, and
`getErrorMessage` would drop it anyway.

## Anti-patterns (do not do)
- `setError(err.message)` or rendering `{String(err)}` — leaks technical detail.
- Rendering a Supabase `AuthApiError` message directly.
- Hardcoded English in JSX (`<Button>Save</Button>`) — use `t('common.save')`.
- Adding a key to `en.ts` but forgetting `uk.ts` (will fail typecheck — fix, don't
  suppress).

## Checklist
- [ ] Every new string has a key in BOTH `en.ts` and `uk.ts`.
- [ ] Copy is CLEAR + ACTIONABLE in BOTH locales (not a literal machine translation).
- [ ] Data/GraphQL failures use `getErrorMessage(err, t('fallback'))`.
- [ ] Auth failures use `authErrorKey(err)` -> `t(key)`.
- [ ] No raw Supabase/GraphQL/network/Prisma text can reach the UI.
- [ ] `pnpm lint` + typecheck pass (missing uk key surfaces as a TS error).

## Done when
Every user-facing string renders through `t()` in both English and Ukrainian, and every
failure path shows a friendly localized message with no technical/internal detail
leaking through.
