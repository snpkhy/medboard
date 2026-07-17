---
name: react-best-practices
description: >-
  Modern React best practices and anti-pattern catalog (2025-26), tailored to
  MedBoard's Next.js + MUI + feature-sliced web app. Use when writing, reviewing,
  or refactoring React components, hooks, and state in apps/web. Covers component
  design, state patterns, hooks misuse, performance, data fetching, and a11y.
---

# React Best Practices & Anti-Patterns — MedBoard

Modern React conventions adapted to **this** stack: Next.js App Router, React 18,
MUI (`styled()` on Emotion), feature-sliced layout, react-hook-form + zod,
graphql-request via `lib/api/*`, i18n via `useI18n().t()`. For code examples see
[examples.md](examples.md). Complements `add-web-feature` and `safe-ui-refactoring`.

> Stack note: MedBoard does **not** use Redux, Axios, `ServicesContext`, or
> styled-components — ignore those patterns from generic React guides. Data comes
> from `apps/web/src/lib/api/*` (graphql-request) consumed through hooks in
> `apps/web/src/application/`.

## Severity Levels

- **CRITICAL** — causes bugs, broken reconciliation, or maintenance nightmares
- **HIGH** — causes performance or scaling problems
- **MEDIUM** — hurts maintainability or DX

---

## Component Design (CRITICAL)

- Components must be pure — same inputs = same output, no side effects during render.
- Business logic lives in hooks (`application/`) or helpers, NOT in component bodies.
- Split container (fetches/orchestrates) from presentational (props → UI). In FSD:
  a route (`app/`) or widget wires data; `ui-kit` primitives just render props.
- Extract helper functions OUTSIDE the component body.
- Max ~200 lines per component — split if larger. Max ~5–7 props — more means it does too much.
- One component per folder: `Component.tsx` + `styled.ts` + `index.ts` (named export) + optional `*.spec.tsx`.

### Composition
- Prefer small focused components over monoliths.
- "Lift content up" (pass `children`) and "push state down" (keep state where it's used).
- Use `children` / composition instead of deep prop drilling.

## Derive, Don't Store (CRITICAL — the #1 anti-pattern)

- NEVER store derived values in `useState`; compute during render.
- NEVER use `useState` + `useEffect` to sync a computed value — just compute it.
- Use `useMemo` ONLY for measurably expensive work.

## State Management (HIGH)

- Colocate state with the component that uses it; don't lift higher than necessary.
- Don't duplicate state across components.
- **Context is dependency injection** (auth, theme, i18n, color mode — as MedBoard
  already does), NOT a global store. Context changes re-render all consumers — split by concern.
- URL-dependent state (job filters, pagination, search) belongs in URL search
  params, not component state.
- Combine related state with `useReducer` instead of many `useState`s.

## Hooks (HIGH)

### useEffect
Before every `useEffect` ask: *is an external system being synchronized?* If not, it's misused.
- NEVER for derived state (compute in render) or event handling (put it in the handler).
- NEVER chain effects that trigger each other.
- ALWAYS declare all deps; ALWAYS clean up subscriptions/timers/listeners (see the
  redirect-timer cleanup in `useSignIn`, the auth subscription cleanup in `ResetPasswordForm`).

### Memoization — be skeptical
- `useMemo` only for genuinely expensive computations (sorting/filtering large lists).
- `useCallback` only when the fn is passed to a `React.memo` child or is a hook dep.
- Trivial strings/arithmetic/booleans do NOT need memoization.

## Render Factories (CRITICAL)

- NEVER use a `renderThing()` camelCase function returning JSX — use `<Thing />`.
- Anything returning JSX is PascalCase. Render factories lose identity each render (remount, lost state, broken hooks).

## Inline Creation in JSX (HIGH)

- Hoist static arrays/objects to module-level constants.
- Memoize dynamic arrays/objects with `useMemo`.
- Extract inline functions to `useCallback` only when passed to memoized children.

## Over-Engineering (CRITICAL)

- Abstractions with one consumer are premature — inline them.
- A "reusable" hook with hardcoded field names isn't reusable — parameterize it.
- Components that only call a hook and return `null`, or only pass props through, add indirection without value.

## Data Fetching (HIGH) — the MedBoard way

- All data access goes through `apps/web/src/lib/api/*` (graphql-request), consumed
  in custom hooks under `apps/web/src/application/` — never call the client from a component body.
- Handle loading / error / empty states in the container (route or widget).
- Wrap async in try/catch; surface failures with `getErrorMessage(err, t('fallback'))`
  (data) or `authErrorKey → authErrors.*` (auth). Never show raw errors — see the `i18n-and-errors` skill.
- Cancel/guard in-flight work on unmount (an `active` flag or `AbortController`).

## MUI Styling (MEDIUM)

- All styles in a colocated `styled.ts` using MUI `styled()` (Emotion) — no `sx`
  soup or inline `style={}`. Name styled parts descriptively.
- Use theme values (`theme.spacing`, `theme.palette`, breakpoints) — not hardcoded px/hex.
- Reuse `ui-kit/` primitives before creating new ones.

## i18n (CRITICAL for this product)

- Never hardcode user-facing text in JSX. Add keys to `i18n/dictionaries/en.ts` +
  `uk.ts` and render with `const { t } = useI18n(); t('section.key')`.

## Error Boundaries (HIGH)

- Next.js App Router: use `error.tsx` (segment) and `global-error.tsx` for render
  errors, with a reset/reload action. MedBoard already has `app/error.tsx` and `not-found.tsx`.
- Boundaries do NOT catch errors in event handlers / async — use try/catch there.

## Key Props (CRITICAL)

- NEVER use array index as `key` for lists that reorder/filter/change.
- NEVER use `Math.random()` or unstable values as keys.
- When mapping fragments, put `key` on `<React.Fragment key={id}>`.

## Conditional Rendering (HIGH)

- NEVER `{count && <X/>}` when `count` can be `0` (renders literal `0`); use `{count > 0 && <X/>}`.
- Replace nested ternaries with early returns; use the early-return pattern for loading/error/empty/success.

## Accessibility (HIGH)

- `aria-label` on icon-only buttons (MedBoard uses these for save/delete/nav).
- Link field errors with `helperText` + `aria-invalid` / `aria-describedby`.
- `aria-live="polite"` for dynamic updates (search counts, toasts).
- Trap focus in modals; provide Escape + visible Close.

## Performance Beyond Memoization (MEDIUM)

- Route/segment code splitting via App Router; `next/dynamic` for heavy client-only components.
- Keep `'use client'` at the leaves — server components by default.

## React 18 / Next notes (MEDIUM)

- Server components by default; add `'use client'` only where interactivity/hooks are needed.
- This repo is React 18 — use `forwardRef` where a ref must pass through (React 19 ref-as-prop does not apply yet).

## Code Organization (MEDIUM)

- Feature-sliced: `app/` (routes) → `widgets/` (composed UI) → `ui-kit/` (primitives);
  `application/` (hooks/services), `domain/` (zod), `lib/` (clients/errors), `i18n/`, `theme/`.
  `ui-kit` must not import from `widgets`/`app`.
- File order: imports (grouped per `import/order`), constants, helpers, component, exports.
- Reuse existing types (`@medboard/shared-types`) and constants over creating new ones.
