# AGENTS.md — Web (Next.js, MUI, feature-sliced)

Scoped rules for `apps/web`. Read the root [`AGENTS.md`](../../AGENTS.md) first.

## Layering

```
app/ (routes)  →  widgets/ (composed feature UI)  →  ui-kit/ (primitives)
application/ (hooks, services)   domain/ (zod schemas)   lib/ (clients, errors, env)
i18n/   theme/
```

- **`ui-kit/`** = reusable leaf components. Must **not** import from `widgets/` or `app/`.
- **`widgets/`** = feature-level composed UI. May use `ui-kit`, `application`, `lib`, `i18n`.
- **`app/`** = App Router pages/routes + `error.tsx`, `not-found.tsx`, `loading.tsx`.
- **`application/`** = hooks & services (`useSignIn`, `auth.service`, `useChat`).
- **`domain/`** = zod schemas (validation lives here, e.g. `credentials.schema.ts`).
- **`lib/`** = api clients (`lib/api/*`), graphql/supabase clients, `errors.ts`,
  `auth-errors.ts`, `env.ts`.

## Component conventions

- One folder per component: `Component.tsx` + `styled.ts` (MUI `styled()`, not a
  pile of inline `sx`) + `index.ts` barrel (**named** export). `*.spec.tsx` beside it.
- Forms: **react-hook-form + zod** (`zodResolver`). Data: **graphql-request**
  via `lib/api/*`.
- `'use client'` only where you need interactivity/hooks; keep server components default.

## i18n — every user-facing string

- Never hardcode display text. Add a key to `src/i18n/dictionaries/en.ts` (source)
  **and** `uk.ts`, then use `const { t } = useI18n(); t('section.key')`.
- The `Dictionary` type is derived from `en.ts`, so a missing `uk` key is a type
  error — that's intentional. Interpolate with `t('k', { count })` → `{count}`.

## Error handling — never show raw errors

- **Auth (Supabase):** map errors through `lib/auth-errors.ts` (`authErrorKey`)
  to an `authErrors.*` i18n key; translate with `t(key)`. New failure modes →
  extend `CODE_MAP`/`MESSAGE_RULES` **and** both dictionaries.
- **GraphQL/data:** `getErrorMessage(err, t('some.fallback'))` from `lib/errors.ts`.
  It shows friendly backend messages but drops technical ones (network/5xx/Prisma).
- Every failable action needs a clear, localized message in **both** locales.

## Testing

`pnpm test:web` (jest + Testing Library). E2E: `pnpm test:e2e` (Playwright);
perf specs are behind `RUN_PERF=1` and excluded from CI.
