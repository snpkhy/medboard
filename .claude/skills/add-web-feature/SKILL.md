---
name: add-web-feature
description: >-
  Build a new MedBoard web UI piece (ui-kit primitive or widget) and wire it into a
  Next.js App Router route the feature-sliced way: folder layout, MUI styled.ts,
  named barrel export, i18n for every string, data via lib/api, react-hook-form + zod
  for forms, error handling via getErrorMessage/authErrorKey, and a *.spec.tsx. Use
  when asked to "add a component", "build a widget", "create a page/route", or "add a
  form" in apps/web.
---

# Add a web feature (Next.js App Router + MUI, feature-sliced)

Web lives in `apps/web/src` with feature-sliced layers:
`app` (routes) - `widgets` (composed feature UI) - `ui-kit` (leaf primitives) -
`application` (hooks) - `domain` (zod schemas/types) - `lib` (api, errors) -
`i18n` - `theme`.

Import direction: `app` -> `widgets` -> `ui-kit`. **`ui-kit` must NOT import from
`widgets` or `app`.** Put reusable, dumb primitives in `ui-kit`; put feature-aware,
composed UI in `widgets`.

## Component folder shape (mandatory)
Every component is a folder `<Component>/`:
- `Component.tsx` — the component. `'use client'` at top if it uses state/hooks/MUI events.
- `styled.ts` — all styling via MUI `styled()` (+ `theme.unstable_sx`). No inline `sx` soup.
- `index.ts` — a **named** barrel export: `export { Component } from './Component';`
- `Component.spec.tsx` — Testing Library test (see `ui-kit/EmptyState/EmptyState.spec.tsx`).

Reference primitives: `apps/web/src/ui-kit/EmptyState`, `ui-kit/AuthTextField`.
Reference widgets: `apps/web/src/widgets/JobForm`, `widgets/SignInForm`, `widgets/JobCard`.

## Steps

### 1. Decide the layer
Leaf/reusable & feature-agnostic -> `ui-kit/`. Composed/feature-specific -> `widgets/`.

### 2. styled.ts
Model on `ui-kit/EmptyState/styled.ts`:
```ts
'use client';
import { Paper, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const Root = styled(Paper)(({ theme }) =>
  theme.unstable_sx({ p: 3, borderRadius: 4, bgcolor: 'background.paper' }),
);
```
Use theme tokens (`background.paper`, `text.secondary`) so light/dark both work — do
not hardcode colors.

### 3. Component.tsx
- Pull styled elements from `./styled`.
- **i18n every user-visible string**: `const { t } = useI18n();` from
  `../../i18n/I18nProvider`, then `t('section.key')`. NEVER hardcode UI text (labels,
  placeholders, aria-labels, button text, error copy).
- For `ui-kit`, keep it presentational — take text via props or `t` inside, but don't
  reach into `lib/api`.

### 4. i18n keys
Add each key to BOTH `apps/web/src/i18n/dictionaries/en.ts` (source) AND
`uk.ts`. The `Dictionary` type derives from `en.ts`, so a key present in `en` but
missing in `uk` is a TYPE error (good — that's your safety net). Interpolation:
`t('jobs.count', { count })` renders `{count}` in the string.

### 5. Data (widgets only)
Read/write through `apps/web/src/lib/api/*` (graphql-request), e.g. `lib/api/jobs.ts`
(`fetchJobs`, `createJob`, `publishJob`), `lib/api/users.ts`, `lib/api/applications.ts`.
Add a new exported function there rather than calling `gqlClient` inline in a component.

### 6. Forms -> react-hook-form + zod
- Schema goes in `apps/web/src/domain/<area>/<name>.schema.ts` (model:
  `domain/auth/credentials.schema.ts`), exporting the schema and its inferred type.
- In the component:
  ```ts
  const { control, handleSubmit, formState: { errors } } =
    useForm<Values>({ resolver: zodResolver(schema), defaultValues });
  ```
  Wire fields with `Controller` or the `control`-aware `ui-kit/AuthTextField`. Model:
  `widgets/SignInForm/SignInForm.tsx`. (Note: `widgets/JobForm` predates this and uses
  local `useState` — prefer the rhf+zod pattern for new forms.)

### 7. Error handling
- Data / GraphQL failures: `getErrorMessage(err, t('some.fallback'))` from
  `lib/errors.ts` — it surfaces friendly backend messages and DROPS technical ones.
- Auth (Supabase) failures: `authErrorKey(err)` from `lib/auth-errors.ts` returns an
  `authErrors.*` key -> render `t(key)`.
- NEVER render raw Supabase/GraphQL/infra strings. See the `i18n-and-errors` skill.

### 8. Wire into a route
Routes live under `apps/web/src/app/<segment>/page.tsx` (existing: `jobs`, `jobs/[id]`,
`jobs/new`, `dashboard`, `profile`, `saved`, `messages`, `(auth)/login`, ...). Import the
widget by its named export and render it. Server vs client: `page.tsx` can be a server
component that renders a `'use client'` widget.

### 9. Test
Add `Component.spec.tsx` (Testing Library): render, assert visible text/roles, use
`user-event` for interactions, mock `lib/api` functions with `jest.mock`. Model:
`ui-kit/EmptyState/EmptyState.spec.tsx`. See the `write-unit-test` skill for details.

### 10. Verify
`pnpm lint` and `pnpm test:web`.

## Checklist
- [ ] Correct layer (ui-kit vs widget); ui-kit imports nothing from widgets/app.
- [ ] Folder = `Component.tsx` + `styled.ts` + `index.ts` (named export) + `*.spec.tsx`.
- [ ] All styling via `styled()`, theme tokens (works in light + dark).
- [ ] Every string via `t('...')`, keys added to BOTH en.ts and uk.ts.
- [ ] Data via `lib/api/*`; forms via react-hook-form + zod (schema in `domain/`).
- [ ] Errors via `getErrorMessage` / `authErrorKey`, never raw backend text.
- [ ] Wired into a route; spec added.

## Done when
`pnpm test:web` and `pnpm lint` pass, the feature renders in its route, every string
is translated in both locales (no TS error from a missing uk key), and no raw
technical error can reach the UI.
