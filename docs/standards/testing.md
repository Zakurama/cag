# Testing standards

Vitest runs two projects (`vitest.config.mts`):

| Project | Where                          | Environment | What it covers                                   |
| ------- | ------------------------------ | ----------- | ------------------------------------------------ |
| `unit`  | `src/**/*.test.{ts,tsx}`       | jsdom       | React components through Testing Library         |
| `int`   | `tests/int/**/*.int.test.ts`   | node        | Payload collections, hooks, access and jobs      |

Run `npm test` (both), `npm run test:unit`, `npm run test:int` or `npm run test:watch`.
CI (`.github/workflows/ci.yml`) runs type-check, lint and both projects on every PR.

## Rules

- **Test-first.** A bug fix starts with a failing test that reproduces it. New behaviour starts
  with a failing test that describes it. Watch it fail for the right reason before writing code.
- **Test behaviour at the public seam, not the implementation.**
  - Backend: go through the Payload Local API on the real instance from
    `tests/int/harness.ts` (`createTestPayload()`): create, update, delete documents and
    observe the results (availability, archived history, pending jobs, the email outbox).
    Check access with `overrideAccess: false` and a `user`. Never call hook functions directly
    or mock `req.payload`.
  - Frontend: render the component the page renders and use it like a visitor would: query by
    role and accessible (French) name, interact with `userEvent`, assert what is on screen.
    Never assert on component state, props passed to children, or CSS classes when a role,
    name or text can be asserted instead.
- **Mock only system boundaries**: SMTP (already replaced by the harness outbox), the clock
  (`vi.useFakeTimers({ toFake: ['Date'] })`), `fetch`, browser APIs jsdom lacks (`matchMedia`)
  and Next.js runtime modules (`next/navigation`). Never mock this repository's own modules.
- **Expected values are literals** from the spec or a worked example, never recomputed the way
  the code computes them.
- **Prove a new test can fail**: when it passes immediately (characterisation of existing
  behaviour), break the code it covers once and see it go red.
- Each integration test file boots its own Payload on a private in-memory SQLite database. Use
  unique names per test (borrower names, emails) instead of cleaning tables between tests.
  `TZ` is pinned to UTC, like the production container.
- Build test data with `tests/fixtures/` factories (`aGame`, `aCategory`). Import them with
  the `@tests/*` alias.
