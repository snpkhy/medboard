---
name: safe-ui-refactoring
description: >-
  Refactor MedBoard MUI/React UI without changing behavior — preserve feature-sliced
  boundaries, i18n keys and test ids, extract logic into hooks/ui-kit, and verify with
  tests + lint + a visual check in small commits. Use when asked to "refactor this
  component", "clean up / extract this UI", "split this widget", "move to a hook", or
  "de-duplicate components" in apps/web.
---

# Safe UI refactoring (MedBoard web)

Goal: change structure, not behavior. The UI should look and act identically before and
after. Verify, don't assume.

## Guardrails to preserve
- **Feature-sliced boundaries**: `app` -> `widgets` -> `ui-kit`. `ui-kit` must not
  import from `widgets`/`app`. When you extract a primitive out of a widget, it moves
  DOWN into `ui-kit`, never the reverse. (See the `// TODO(fsd-migration)` note in
  `widgets/JobForm/JobForm.tsx` for the direction of travel.)
- **i18n keys**: keep the exact `t('section.key')` calls. Don't rename or inline keys.
  If you relocate a component, the keys travel with it unchanged. Never introduce a
  hardcoded string during a refactor.
- **Test ids / roles / accessible names**: keep them stable so existing `*.spec.tsx`
  queries (`getByRole`, `getByText`, `data-testid`) still pass.
- **Public API / named exports**: keep each folder's `index.ts` named export the same so
  importers don't break. If you must rename, update every importer in the same change.
- **styled() convention**: styling stays in `styled.ts` via `styled()` + theme tokens —
  don't convert to inline `sx` soup, and keep light/dark theme tokens intact.

## Method
1. **Characterize first.** If the component lacks a spec, add one that pins current
   behavior BEFORE refactoring (see `write-unit-test` skill). Run `pnpm test:web` to get
   a green baseline.
2. **Extract in small steps:**
   - Repeated markup/logic -> a `ui-kit` primitive (folder: `Component.tsx` +
     `styled.ts` + `index.ts` + `*.spec.tsx`).
   - Stateful/data logic -> a hook under `apps/web/src/application/<area>/useX.ts`
     (model: `application/auth/useSignIn.ts`), leaving the component presentational.
   - Inline styles -> `styled.ts`.
3. **One concern per commit.** Keep diffs small and reviewable; commit after each green
   step so a regression is easy to bisect. (Only commit when the user asks.)
4. **No behavior change.** Same props in -> same rendered output and side-effects out.
   If you find a bug, note it separately — don't silently "fix" it inside a refactor.

## Verify (every step)
- `pnpm test:web` — the pinned tests still pass.
- `pnpm lint` — boundaries and style rules hold.
- Visual/functional check: run `pnpm web` and confirm the screen looks and behaves the
  same in BOTH light and dark theme and BOTH locales (en/uk) if the change touches
  visible copy or layout.

## Checklist
- [ ] Behavior unchanged (same props -> same output/side-effects).
- [ ] FSD boundaries intact; extracted primitives live in `ui-kit`, logic in `application` hooks.
- [ ] i18n keys, test ids, roles, and named exports preserved.
- [ ] Styling stays in `styled.ts` with theme tokens (light + dark still correct).
- [ ] Tests pinned before refactor; `pnpm test:web` + `pnpm lint` green after.
- [ ] Small, single-concern commits; visual check done.

## Done when
`pnpm test:web` and `pnpm lint` pass with no test rewrites needed to accommodate the
change, the UI is visually and behaviorally identical in both themes/locales, and the
code is cleaner (less duplication, clearer layering) than before.
