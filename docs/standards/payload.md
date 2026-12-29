# Payload CMS standards

Payload **3.58** is the backend: admin UI, auth, data model, jobs and email. Generic Payload
knowledge lives in the `payload` skill. It targets a slightly newer 3.x, so when an API it
shows is missing, check `node_modules/payload` for the installed version.

## Data model

| Collection (`slug`) | Purpose                                                | Access                     |
| ------------------- | ------------------------------------------------------ | -------------------------- |
| `users`             | Accounts, `role`: `bureau`, `passePartout` or `guest`  | bureau, or self for read   |
| `games`             | Board games, with stock (`copies` / `availableCopies`) | public read, bureau write  |
| `gameCategories`    | Game categories                                        | public read, bureau write  |
| `loans`             | Open loans: games, borrower and return date            | bureau, passePartout       |
| `loanHistory`       | Read-only archive of returned loans                    | read: both, delete: bureau |

Collection files don't get `types.ts` / `constants.ts`. Instead, hardcoded values become named
constants at the top of the file, or in the domain service's `constants.ts` when the hooks or
the site use them too (`UNLIMITED_PLAYERS`, `AVAILABILITY_NOT_SET`). The name replaces the
comment that used to explain the literal (`SESSION_DURATION_SECONDS`, not `60 * 60 * 12 // 12 hours`).

Names in code are English and follow [GLOSSARY.md](../../GLOSSARY.md) (slugs, field names);
`labels`/`label` shown in the admin are French. Use camelCase `name`s. The role values
`bureau` and `passePartout` are domain names and stay French.

## Rules

- **Access control** comes from the reusable functions in `src/service/accessControl.ts`
  (`isMember`, `isBureau`, `isBureauOrMe`). Every collection declares all four operations
  explicitly. Add a named function there rather than an inline lambda when a rule is reused.
- **Signed in does not mean trusted**: guests have an account but see only public data. Never
  grant access on `!!req.user` alone. Payload's own defaults do exactly that, so `users` sets
  `access.admin` and `access.unlock`, `jobs.access.run` is set, and `onInit` closes the document
  locks (`src/service/users/documentLocks.ts`). Check for new such defaults on Payload upgrades.
- **Sign-in with CLA** (OpenID Connect) lives in `src/service/oidc/`, as endpoints of `users`
  (`/api/users/oidc/login` and `/callback`). It ends by opening a normal Payload session, so no
  custom auth strategy is needed and both sign-in methods behave the same afterwards. Accounts
  are matched on `claId` (the CLA `sub`), then on the verified email address.
- **Members-only fields** (`games.storageLocation`, `games.notes`) have `access: { read: isMember }`,
  which also stops others from filtering or sorting on them. The Local API skips it by default, so
  anything that feeds a public page must read with `overrideAccess: false`, as `getGames` does.
- **Stock invariant**: `games.availableCopies` is never set by an admin. It is only changed by
  `reserveGames` / `releaseGames` (`src/service/loans/stock.ts`) from `loans` hooks, and
  by `maintainAvailability` (`src/service/games/hooks.ts`) when copies change. It must stay
  within `0..copies`. Any new loan or return path goes through those functions.
- **Catalogue cache**: `/games` reads the catalogue from a cache tagged `catalogue`
  (`getGames` in `src/service/data.ts`). `games` and `game-categories` expire it in their
  `afterChange` / `afterDelete` hooks (`src/service/games/cache.ts`); loans and returns reach it
  through the `games` update of the stock functions. A new collection whose data shows on
  `/games` must register the same hooks. Changes made outside the Next.js server (seed script)
  appear only when the cache expires (`CATALOGUE_CACHE_LIFE`, one day).
- **Hooks** receive `req`. Nested Local API calls inside a hook must pass it as an option,
  `req.payload.update({ collection, id, data, req })`, so they join the hook's transaction and
  roll back with it. Never call `getPayload` inside a hook.
- **Collections declare, services decide.** A collection file holds its schema, access and the
  list of its hooks. The hook logic lives in `src/service/<collection>/` as named hooks
  (`src/service/loans/hooks.ts`), so the collection reads as a schema and the rules stay
  in one place.
- **Local API outside hooks** (Server Components, server actions): get the instance with
  `getPayload({ config })` from `@/payload.config`, as in `src/service/data.ts`. The Local API
  skips access control by default: when you act on behalf of a user, pass `user` and
  `overrideAccess: false`.
- **Jobs**: reminder emails are Payload tasks in `src/tasks/`, queued with `waitUntil` and
  auto-run hourly (`payload.config.ts`). Store queued job IDs on the document (`jobIds`) so they
  can be cancelled when the document is deleted. A field the hooks must read is hidden with
  `admin: { hidden: true, disableListColumn: true, disableListFilter: true, disableBulkEdit: true }`
  (form, list, filters, bulk edit), never `hidden: true`, which strips it from hook documents
  too.
- **Emails** are HTML templates in `src/service/email/`. User-facing text is French.

## Testing

Behaviour is covered by the integration tests in `tests/int/` (see
[testing.md](testing.md)). Change a collection or hook test-first through the Local API.

## After changing the schema

1. `npm run generate:types` regenerates `src/payload-types.ts` (never edit it by hand).
2. `npm run generate:importmap` if admin components were added or moved.
3. `npm run payload migrate:create <name>` writes a migration to `src/migrations/`. Drizzle
   turns renames into drop + create (data loss): rewrite them as `ALTER TABLE ... RENAME`.
   Commit the migration with the change. Production is migrated offline, see
   [../operations/database-migrations.md](../operations/database-migrations.md).
