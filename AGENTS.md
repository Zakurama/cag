# AGENTS.md

Main guidance for AI agents (Claude Code, GitHub Copilot) working in this repository. If other
instructions conflict with it, follow this file.

## Project overview

The website of **Centr'All Games**, the board-game association of École Centrale de Lille.
It presents the association, lists the game catalogue with live availability, and lets members
of the association manage game borrows (emprunts) from the Payload admin panel, with reminder
emails before and after the return date.

- **Framework:** Next.js 15.3 App Router + React 19, **about to be upgraded to Next 16**.
  Write code that is valid on 16 (see the docs index below).
- **CMS / backend:** Payload CMS 3.58, mounted inside the Next app (`/admin`, `/api`)
- **Database:** SQLite (`@payloadcms/db-sqlite`, file set by `DATABASE_URI`)
- **Styling:** Tailwind CSS 4, class-based dark mode
- **Email:** Nodemailer through Payload, sent by Payload jobs
- **Deploy:** Docker image (`output: 'standalone'`) published to GHCR on push to `main`
- **Package manager:** npm (`package-lock.json`, `.npmrc` sets `legacy-peer-deps`)
- **Language:** UI copy, admin labels, emails and domain names are **French**. Code
  identifiers and comments are English, apart from domain nouns (`jeux`, `emprunts`).

## Layout

```
src/
├── app/(frontend)/     public site: layout, pages, Tailwind styles.css
├── app/(payload)/      Payload admin + API routes (generated, do not hand-edit)
├── collections/        Payload collections: Users, Jeux, CategoriesJeux, Emprunts, HistoriqueEmprunt
├── components/         React components, one folder per component (index.tsx)
├── service/            access control, borrow/return logic, data loaders, email templates
├── tasks/              Payload job tasks (reminder emails)
├── utils/              table primitives, sorting strategies, helpers
├── payload.config.ts   Payload configuration
└── payload-types.ts    generated, run `npm run generate:types`
```

## Golden rules

1. **Read the relevant standard before editing.** Rules live only in these files. Path-scoped
   agent instructions point to them automatically, but read them yourself as well:
   - [docs/standards/nextjs.md](docs/standards/nextjs.md): routes, server/client
     boundaries, metadata, Next 16 readiness
   - [docs/standards/payload.md](docs/standards/payload.md): collections, access control,
     hooks, stock invariant, jobs, type generation
   - [docs/standards/components.md](docs/standards/components.md): component structure,
     Tailwind, theming, accessibility
2. **Use the version-matched Next.js docs, not memory.** Next 16 changed many APIs. Before
   writing Next.js code, look the topic up in the docs index below. If `.next-docs/` is missing,
   run `npm run agents:next-docs`.
3. **After every change**, run `npx tsc --noEmit` and `npm run lint`, then fix what they report
   and re-run until type-check passes and lint shows **no errors and no new warnings** in the
   files you touched. Existing warnings in generated files (`src/migrations/`,
   `payload-generated-schema.ts`) are known.
4. **After a Payload schema change**, run `npm run generate:types` (and
   `npm run generate:importmap` if an admin component changed) and commit the regenerated files.
5. There is **no automated test suite yet**. Do not claim a behaviour change is tested. Verify
   UI changes in the running app (`npm run dev`, see the `next-dev-loop` skill) and say what you
   checked. When adding tests, write them test-first.
6. Never commit secrets, `.env*` files, `cag.db` or `src/migrations/` (all gitignored).

## Agent skills

Skills are managed by [APM](https://github.com/microsoft/apm) and declared in `apm.yml`. They are
deployed to `.claude/skills/` (Claude Code) and `.agents/skills/` (Copilot and other agents).

| Skill                                                    | Use it when                                                             |
| -------------------------------------------------------- | ----------------------------------------------------------------------- |
| `grilling`, `grill-me`                                   | stress-testing a plan or design before building it                      |
| `grill-with-docs`, `domain-modeling`                     | the same, while recording terms in `GLOSSARY.md` and decisions in `docs/adr/` |
| `next-best-practices`                                    | writing or reviewing any Next.js code                                   |
| `react-best-practices`                                   | React performance: waterfalls, bundle size, re-renders                  |
| `next-dev-loop`                                          | verifying a change in the running dev server                            |
| `next-bundle-optimizer`                                  | slow first load, oversized client bundles                               |
| `next-cache-components-*`, `next-partial-prefetching-*`  | adopting Next 16 Cache Components / Partial Prefetching (after the upgrade) |
| `payload`                                                | collections, fields, hooks, access control, Local API                   |

### Managing agent configuration

- `apm install` deploys everything from `apm.lock.yaml`. `apm update` refreshes refs.
- Add a skill with `apm install <owner>/<repo>/<path>#<ref>`. Pin version-sensitive skills to a
  tag or SHA (see the comments in `apm.yml`).
- This repo's own primitives live in `.apm/` (`instructions/`, `skills/`, `agents/`). Edit them
  **there**, never the deployed copies in `.claude/`, `.agents/` or `.github/instructions/`,
  then run `apm install` and commit both the source and the deployed files.

## Common commands

| Task                         | Command                       |
| ---------------------------- | ----------------------------- |
| Dev server                   | `npm run dev`                 |
| Dev server, clean cache      | `npm run devsafe`             |
| Production build             | `npm run build`               |
| Type-check                   | `npx tsc --noEmit`            |
| Lint                         | `npm run lint`                |
| Regenerate Payload types     | `npm run generate:types`      |
| Regenerate admin import map  | `npm run generate:importmap`  |
| Fetch Next.js docs for agents| `npm run agents:next-docs`    |
| Deploy agent skills          | `apm install`                 |

Local setup (env vars, SMTP) is described in [README.md](README.md).
