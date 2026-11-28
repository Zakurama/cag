# AGENTS.md

Main guidance for AI agents (Claude Code, GitHub Copilot) working in this repository. If other
instructions conflict with it, follow this file.

## Project overview

The website of **Centr'All Games**, the board-game association of École Centrale de Lille.
It presents the association, lists the game catalogue with live availability, and lets members
of the association record game loans from the Payload admin panel, with reminder
emails before and after the return date.

- **Framework:** Next.js 15.3 App Router + React 19, **about to be upgraded to Next 16**.
  Write code that is valid on 16 (see the docs index below).
- **CMS / backend:** Payload CMS 3.58, mounted inside the Next app (`/admin`, `/api`)
- **Database:** SQLite (`@payloadcms/db-sqlite`, file set by `DATABASE_URI`)
- **Styling:** Tailwind CSS 4, class-based dark mode
- **Email:** Nodemailer through Payload, sent by Payload jobs
- **Tests:** Vitest + Testing Library (jsdom), Payload integration tests on in-memory SQLite
- **Deploy:** Docker image (`output: 'standalone'`) published to GHCR on push to `main`
- **Formatting:** Prettier, shared config in `.prettierrc.json`
- **Package manager:** npm (`package-lock.json`, `.npmrc` sets `legacy-peer-deps`)
- **Language:** everything in the code is **English**: identifiers, slugs, fields, comments,
  docs. Everything shown to people (pages, admin labels, emails, error messages) is
  **French**. [GLOSSARY.md](GLOSSARY.md) maps each domain term to its French wording. The
  roles **Bureau** and **Passe-partout** are domain names and stay French everywhere.

## Layout

```
src/
├── app/(frontend)/     public site: layout, pages, Tailwind styles.css
├── app/(payload)/      Payload admin + API routes (generated, do not hand-edit)
├── collections/        Payload collections: Users, Games, GameCategories, Loans, LoanHistory
├── components/         React components, one folder per component (index.tsx)
├── migrations/         versioned database migrations (see docs/operations/)
├── service/            access control, loan (loans/) and stock (games/) logic, data, emails
├── tasks/              Payload job tasks (reminder emails)
├── utils/              table primitives, sorting strategies, helpers
├── payload.config.ts   Payload configuration
└── payload-types.ts    generated, run `npm run generate:types`
tests/
├── int/                Payload integration tests + harness (in-memory SQLite, email outbox)
├── fixtures/           test data factories
└── setup/              Vitest setup files
scripts/seed/           `npm run seed`: edge-case games and loans for a local database
```

## Golden rules

1. **Use the domain vocabulary of [GLOSSARY.md](GLOSSARY.md)** in code, tests and docs.
2. **Read the relevant standard before editing.** Rules live only in these files. Path-scoped
   agent instructions point to them automatically, but read them yourself as well:
   - [docs/standards/nextjs.md](docs/standards/nextjs.md): routes, server/client
     boundaries, metadata, Next 16 readiness
   - [docs/standards/payload.md](docs/standards/payload.md): collections, access control,
     hooks, stock invariant, jobs, type generation
   - [docs/standards/components.md](docs/standards/components.md): component structure,
     Tailwind, theming, accessibility
   - [docs/standards/testing.md](docs/standards/testing.md): Vitest projects, test-first,
     public seams, what may be mocked
3. **Use the version-matched Next.js docs, not memory.** Next 16 changed many APIs. Before
   writing Next.js code, look the topic up in the docs index below. If `.next-docs/` is missing,
   run `npm run agents:next-docs`.
4. **After every change**, run `npm run format`, `npx tsc --noEmit`, `npm run lint` and
   `npm test`, then fix what they report and re-run until type-check and tests pass and lint
   shows **no errors and no new warnings** in the files you touched. The existing warning in
   `payload-generated-schema.ts` is known. Formatting follows `.prettierrc.json` (single
   quotes, 100 columns); CI fails on unformatted files.
5. **After a Payload schema change**, run `npm run generate:types` (and
   `npm run generate:importmap` if an admin component changed), create a migration
   (`npm run payload migrate:create <name>`, renames rewritten as `ALTER TABLE ... RENAME`)
   and commit it all. Production is migrated with
   [docs/operations/database-migrations.md](docs/operations/database-migrations.md).
6. **Work test-first and keep `npm test` green.** Every bug fix starts with a failing test
   that reproduces it, and every behaviour change with a failing test that describes it. Follow
   [docs/standards/testing.md](docs/standards/testing.md). For UI changes, also check the
   running app (`npm run dev`, see the `next-dev-loop` skill) and say what you checked.
7. Never commit secrets, `.env*` files or database files (`cag.db`, `prod.db`).

## Agent skills

Skills are managed by [APM](https://github.com/microsoft/apm) and declared in `apm.yml`. They are
deployed to `.claude/skills/` (Claude Code) and `.agents/skills/` (Copilot and other agents).

| Skill                                                   | Use it when                                                                   |
| ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `grilling`, `grill-me`                                  | stress-testing a plan or design before building it                            |
| `grill-with-docs`, `domain-modeling`                    | the same, while recording terms in `GLOSSARY.md` and decisions in `docs/adr/` |
| `next-best-practices`                                   | writing or reviewing any Next.js code                                         |
| `react-best-practices`                                  | React performance: waterfalls, bundle size, re-renders                        |
| `next-dev-loop`                                         | verifying a change in the running dev server                                  |
| `next-bundle-optimizer`                                 | slow first load, oversized client bundles                                     |
| `next-cache-components-*`, `next-partial-prefetching-*` | adopting Next 16 Cache Components / Partial Prefetching (after the upgrade)   |
| `payload`                                               | collections, fields, hooks, access control, Local API                         |

### Managing agent configuration

- `apm install` deploys everything from `apm.lock.yaml`. `apm update` refreshes refs.
- Add a skill with `apm install <owner>/<repo>/<path>#<ref>`. Pin version-sensitive skills to a
  tag or SHA (see the comments in `apm.yml`).
- This repo's own primitives live in `.apm/` (`instructions/`, `skills/`, `agents/`). Edit them
  **there**, never the deployed copies in `.claude/`, `.agents/` or `.github/instructions/`,
  then run `apm install` and commit both the source and the deployed files.

## Common commands

| Task                          | Command                                   |
| ----------------------------- | ----------------------------------------- |
| Dev server                    | `npm run dev`                             |
| Dev server, clean cache       | `npm run devsafe`                         |
| Production build              | `npm run build`                           |
| Type-check                    | `npx tsc --noEmit`                        |
| Lint                          | `npm run lint`                            |
| Format / check formatting     | `npm run format` / `npm run format:check` |
| All tests                     | `npm test`                                |
| Unit / integration tests      | `npm run test:unit` / `npm run test:int`  |
| Tests in watch mode           | `npm run test:watch`                      |
| Seed local edge-case data     | `npm run seed` / `npm run seed:reset`     |
| Regenerate Payload types      | `npm run generate:types`                  |
| Regenerate admin import map   | `npm run generate:importmap`              |
| Fetch Next.js docs for agents | `npm run agents:next-docs`                |
| Deploy agent skills           | `apm install`                             |

Local setup (env vars, SMTP) is described in [README.md](README.md).
