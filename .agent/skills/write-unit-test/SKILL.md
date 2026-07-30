---
name: write-unit-test
description: >-
  Write jest unit tests the MedBoard way — web with Testing Library (render +
  user-event, mock lib/api), api with in-memory repo fakes via the DI token for
  use-cases and supertest for resolvers. Covers naming, colocation, what to assert,
  and how to run. Use when asked to "add tests", "write a spec", "test this
  component/use-case", or "improve coverage".
---

# Write a unit test (MedBoard)

Runner: jest. Specs are COLOCATED next to the code as `*.spec.ts` (api) or
`*.spec.tsx` (web). Run:
- `pnpm test:web` — web (jsdom + Testing Library)
- `pnpm test:api` — api (node)
- `pnpm test` — everything

## API tests

### Use-case (the common case) — in-memory repo fake via the interface
Do NOT touch Prisma. Build a `jest.Mocked<XRepository>` and inject it directly.
Model: `apps/api/src/modules/jobs/application/use-cases/create-job.use-case.spec.ts`.
```ts
function makeRepo(): jest.Mocked<JobRepository> {
  return {
    findById: jest.fn(),
    search: jest.fn(),
    count: jest.fn(),
    save: jest.fn().mockResolvedValue(undefined),
    delete: jest.fn(),
  };
}

describe('CreateJobUseCase', () => {
  let repo: jest.Mocked<JobRepository>;
  let useCase: CreateJobUseCase;
  beforeEach(() => {
    repo = makeRepo();
    useCase = new CreateJobUseCase(repo);   // inject the fake directly
  });

  it('creates a draft job and persists it', async () => {
    const result = await useCase.execute(baseInput);
    expect(result.id).toEqual(expect.any(String));
    expect(repo.save).toHaveBeenCalledTimes(1);
    const saved = repo.save.mock.calls[0][0] as Job;
    expect(saved.title).toBe('Nurse');
  });

  it('rejects a one-sided salary range', async () => {
    await expect(useCase.execute({ ...baseInput, salaryMin: 100 }))
      .rejects.toBeInstanceOf(BadRequestException);
    expect(repo.save).not.toHaveBeenCalled();
  });
});
```
Assert: the returned value, the exact aggregate handed to `repo.save`, that invariant
violations throw the right Nest exception, and that `save` is NOT called on failure.

### Domain (VO / entity)
Colocated `*.vo.spec.ts` / `*.entity.spec.ts`. Assert `create()`/behavior methods throw
`DomainException` on invalid input and produce correct getters on valid input. Model:
`jobs/domain/value-objects/salary-range.vo.spec.ts`.

### Resolver / integration — supertest
When a test must exercise the GraphQL layer end to end, bootstrap a Nest testing module
and drive it with `supertest` (POST to `/graphql`), swapping the real repo for a fake
via the token: `.overrideProvider(JOB_REPOSITORY).useValue(fakeRepo)`. Reserve this for
behavior that unit-level use-case tests can't cover.

## Web tests (Testing Library)

Model: `apps/web/src/ui-kit/EmptyState/EmptyState.spec.tsx`.
```ts
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JobCard } from './JobCard';

describe('JobCard', () => {
  it('renders the title', () => {
    render(<JobCard title="Nurse" /* ... */ />);
    expect(screen.getByText('Nurse')).toBeInTheDocument();
  });
});
```
- Query by ROLE/TEXT the user sees (`getByRole('button', { name })`, `getByText`), not
  by class or test id where avoidable.
- Interactions: `const user = userEvent.setup(); await user.click(...)` /
  `await user.type(...)`.
- Mock data access — `jest.mock('../../lib/api/jobs')` and assert the mocked function was
  called / drive UI off its resolved value. Do not hit the network.
- If the component calls `useI18n()`, render it within the provider or assert on keys/
  provided text as the existing specs do; keep assertions on stable, translated copy.
- Assert conditional rendering both ways (present when expected, absent otherwise) — see
  the EmptyState spec's link-vs-button-vs-nothing cases.

## Naming & colocation
- File sits beside the unit: `create-job.use-case.spec.ts`, `EmptyState.spec.tsx`.
- One top-level `describe` named after the unit; `it('does X ...')` per behavior.

## Checklist
- [ ] Spec colocated with `.spec.ts`/`.spec.tsx` naming.
- [ ] API use-case tests inject an in-memory fake via the repo interface — no Prisma.
- [ ] Assert outputs, side-effects (`repo.save` args/count), and thrown exception types.
- [ ] Web tests query by role/text, use `user-event`, mock `lib/api`.
- [ ] Both success and failure/empty paths covered.
- [ ] `pnpm test:api` / `pnpm test:web` green.

## Done when
The new spec runs green under `pnpm test:api` or `pnpm test:web`, is colocated with its
unit, and would fail if the behavior it describes regressed.
