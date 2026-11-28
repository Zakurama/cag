# Payload CMS standards

Payload **3.58** is the backend: admin UI, auth, data model, jobs and email. Generic Payload
knowledge lives in the `payload` skill. It targets a slightly newer 3.x, so when an API it
shows is missing, check `node_modules/payload` for the installed version.

## Data model

| Collection (`slug`)  | Purpose                                                  | Access                       |
| -------------------- | -------------------------------------------------------- | ---------------------------- |
| `users`              | Admin accounts, `role`: `bureau` or `passePartout`       | bureau, or self for read     |
| `jeux`               | Board games, with stock (`nbGames` / `nbGamesAvailable`) | public read, bureau write    |
| `categoriesJeux`     | Game categories                                          | public read, bureau write    |
| `emprunts`           | Active borrows: games, borrower and return date          | any logged-in user           |
| `historiqueEmprunt`  | Read-only archive of deleted (returned) borrows          | read: user, delete: bureau   |

Domain vocabulary is French (slugs, field names, labels). Keep new collections and fields
consistent: French `labels`/`label` for the admin UI, camelCase `name`s.

## Rules

- **Access control** comes from the reusable functions in `src/service/accessControl.ts`
  (`isUser`, `isBureau`, `isBureauOrMe`, ...). Every collection declares all four operations
  explicitly. Add a named function there rather than an inline lambda when a rule is reused.
- **Stock invariant**: `jeux.nbGamesAvailable` is never set by an admin. It is only changed by
  `borrowGame` / `returnGame` (`src/service/borrowGames.ts`) from `emprunts` hooks, and must
  stay within `0..nbGames`. Any new borrow or return path goes through those functions.
- **Hooks** receive `req`. Nested Local API calls inside a hook must pass it as an option,
  `req.payload.update({ collection, id, data, req })`, so they join the hook's transaction and
  roll back with it. Never call `getPayload` inside a hook. (Older code such as
  `borrowGames.ts` predates this rule; fix it when you touch it.)
- **Local API outside hooks** (Server Components, server actions): get the instance with
  `getPayload({ config })` from `@/payload.config`, as in `src/service/data.ts`. The Local API
  skips access control by default: when you act on behalf of a user, pass `user` and
  `overrideAccess: false`.
- **Jobs**: reminder emails are Payload tasks in `src/tasks/`, queued with `waitUntil` and
  auto-run hourly (`payload.config.ts`). Store queued job IDs on the document (`jobIds`) so they
  can be cancelled when the document is deleted.
- **Emails** are HTML templates in `src/service/email/`. User-facing text is French.

## After changing the schema

1. `npm run generate:types` regenerates `src/payload-types.ts` (never edit it by hand).
2. `npm run generate:importmap` if admin components were added or moved.
3. Migrations (`src/migrations/`) are gitignored and generated per environment: do not commit
   them.
