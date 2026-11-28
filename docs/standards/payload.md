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
  `reserveGames` / `releaseGames` (`src/service/emprunts/stock.ts`) from `emprunts` hooks, and
  by `maintainAvailability` (`src/service/jeux/hooks.ts`) when copies change. It must stay
  within `0..nbGames`. Any new borrow or return path goes through those functions.
- **Hooks** receive `req`. Nested Local API calls inside a hook must pass it as an option,
  `req.payload.update({ collection, id, data, req })`, so they join the hook's transaction and
  roll back with it. Never call `getPayload` inside a hook.
- **Collections declare, services decide.** A collection file holds its schema, access and the
  list of its hooks. The hook logic lives in `src/service/<collection>/` as named hooks
  (`src/service/emprunts/hooks.ts`), so the collection reads as a schema and the rules stay
  in one place.
- **Local API outside hooks** (Server Components, server actions): get the instance with
  `getPayload({ config })` from `@/payload.config`, as in `src/service/data.ts`. The Local API
  skips access control by default: when you act on behalf of a user, pass `user` and
  `overrideAccess: false`.
- **Jobs**: reminder emails are Payload tasks in `src/tasks/`, queued with `waitUntil` and
  auto-run hourly (`payload.config.ts`). Store queued job IDs on the document (`jobIds`) so they
  can be cancelled when the document is deleted. A field the hooks must read is hidden with
  `admin: { hidden: true }`, never `hidden: true`, which strips it from hook documents too.
- **Emails** are HTML templates in `src/service/email/`. User-facing text is French.

## Testing

Behaviour is covered by the integration tests in `tests/int/` (see
[testing.md](testing.md)). Change a collection or hook test-first through the Local API.

## After changing the schema

1. `npm run generate:types` regenerates `src/payload-types.ts` (never edit it by hand).
2. `npm run generate:importmap` if admin components were added or moved.
3. Migrations (`src/migrations/`) are gitignored and generated per environment: do not commit
   them.
