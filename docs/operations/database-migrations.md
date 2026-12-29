# Database migrations in production

Production runs the Docker image with `docker-compose-production.yml`. The database is the
SQLite file `cag.db`, mounted into the container from the server (the `volumes:` line). The
image is a Next.js standalone build without the Payload CLI, so **migrations are applied
offline**: stop the site, copy the database to your laptop, migrate it there, copy it back,
then start the new image.

Never run a new image on an old database, or an old image on a migrated database: the code and
the schema must change together. That's why the site is stopped for the whole procedure
(usually a few minutes).

## What you need

- SSH access to the server, with `docker compose` there.
- On your laptop: this repository at the version you are deploying, `npm ci` done, and
  `sqlite3` (`sudo apt install sqlite3` if missing).
- The image for that version already built (the GitHub workflow publishes it when `main` is
  pushed).

In the commands below, replace:

| Placeholder       | Meaning                                                   |
| ----------------- | --------------------------------------------------------- |
| `server`          | your SSH login, e.g. `me@my-server`                       |
| `/srv/cag`        | the folder holding `docker-compose-production.yml`        |
| `/srv/cag/cag.db` | the database path on the server (left side of `volumes:`) |

## Procedure

### 1. Stop the site (server)

```bash
ssh server
cd /srv/cag
docker compose -f docker-compose-production.yml stop node
```

Stopping first means nobody can write to the database (or receive a reminder) while you work
on a copy.

### 2. Back up the database (server)

```bash
ls -l /srv/cag/cag.db*          # note the owner, and whether -wal / -shm files exist
cp -p /srv/cag/cag.db /srv/cag/cag.db.backup-$(date +%F)
```

If `cag.db-wal` or `cag.db-shm` are listed, the site didn't stop cleanly. Start and stop it
once more (`docker compose ... start node`, then `stop node`) so SQLite folds them back into
`cag.db`, then make the backup.

### 3. Copy it to your laptop

```bash
scp server:/srv/cag/cag.db ./prod.db
```

Run this and every following command from the repository root on your laptop. `prod.db` is
gitignored, so it can't be committed by accident. Delete it at the end (step 8).

### 4. Check it and remove the dev-mode marker (laptop)

```bash
sqlite3 prod.db "PRAGMA integrity_check;"                  # must print: ok
sqlite3 prod.db "SELECT name, batch FROM payload_migrations;"
```

If one of the rows has batch `-1` (usually named `dev`), the database was created by a
development server pushing its schema. Payload would then stop and ask for confirmation instead
of migrating. Remove that marker. It holds no data:

```bash
sqlite3 prod.db "DELETE FROM payload_migrations WHERE batch = -1;"
```

Write down a few counts to compare after the migration, for example for the English-names
release:

```bash
sqlite3 prod.db "SELECT count(*) FROM jeux; SELECT count(*) FROM emprunts; SELECT count(*) FROM historique_emprunt;"
```

### 5. Migrate (laptop)

`payload migrate` runs **every** migration file it finds in `src/migrations/`, so that folder
must hold only the committed migrations:

```bash
git status --short src/migrations     # must print nothing
DATABASE_URI=file:./prod.db npm run payload migrate
```

You should see `Migrating: <name>` then `Migrated: <name>` for each new migration, then `Done.`
(An `ECONNREFUSED` line about Nodemailer is harmless: it's the SMTP check of your local
`.env`.) Check the result:

```bash
DATABASE_URI=file:./prod.db npm run payload migrate:status     # every migration: Ran = Yes
sqlite3 prod.db "PRAGMA integrity_check;"                         # ok
```

and compare the counts from step 4. For the English-names release:

```bash
sqlite3 prod.db "SELECT count(*) FROM games; SELECT count(*) FROM loans; SELECT count(*) FROM loan_history;"
```

If anything fails, stop here: production is untouched (it's still the backup's content). Start
the old image again (`docker compose ... start node`) and investigate.

### 6. Copy the migrated database back (laptop, then server)

```bash
scp ./prod.db server:/srv/cag/cag.db
ssh server
ls -l /srv/cag/cag.db          # same owner as noted in step 2? If not:
sudo chown <owner>:<group> /srv/cag/cag.db
```

The container runs as the `user:` set in the compose file, which must be able to write the
file.

### 7. Start the new version (server)

In `docker-compose-production.yml`, set `image:` to the new version, then:

```bash
docker compose -f docker-compose-production.yml pull node
docker compose -f docker-compose-production.yml up -d node
docker compose -f docker-compose-production.yml logs -f node     # Ctrl+C to leave
```

Open the site: the games page lists the catalogue, and in `/admin` the games, loans and their
history are all there.

### 8. Clean up

Delete `prod.db` from your laptop. Keep the server backup until you're confident (a few days),
then delete it.

## Rolling back

```bash
docker compose -f docker-compose-production.yml stop node
cp -p /srv/cag/cag.db.backup-YYYY-MM-DD /srv/cag/cag.db
# set image: back to the previous version in docker-compose-production.yml
docker compose -f docker-compose-production.yml up -d node
```

Anything written between step 7 and the rollback is lost.

## Release notes: English names (`20261128_134150_english_names`)

- Renames collections and fields to English in place, keeping every row: `jeux` -> `games`,
  `categoriesJeux` -> `gameCategories`, `emprunts` -> `loans`, `historiqueEmprunt` ->
  `loanHistory`, plus their fields (see `GLOSSARY.md`). Pending reminders are kept and still
  sent.
- Admin URLs change (`/admin/collections/jeux` becomes `/admin/collections/games`): update any
  bookmarks. The column and sort preferences of these admin lists go back to their defaults.
- Accounts, roles and sessions are unchanged: nobody needs to sign in again.

## Release notes: Payload 3.94 and Next.js 16 (`20261128_150111_payload_3_94`)

- Payload's own tables change: a new `payload_kv` table, a new `users.reset_password_requested_at`
  column, and the document-locks table loses its column for jobs (jobs can no longer be locked).
  No application data changes.
- If production hasn't received the English-names release yet, step 5 runs both migrations in
  order, in one go.
- The image runs Node.js 24 (>= 24.22.3, the minimum Payload 3.94 needs) on Debian 11
  (bullseye). Not a newer Debian: the server's Docker Engine 19.03 blocks the `clone3` syscall
  that newer glibc uses to start threads, and Node then aborts at startup with
  `Assertion failed: ... uv_thread_create`. Upgrading Docker to 20.10.10 or newer lifts this
  limit (see the comment at the top of the `Dockerfile`).

## Release notes: sign-in with CLA (`20261229_151205_cla_sign_in`)

- Adds an empty `users.cla_id` column and its unique index. Existing accounts, roles, passwords
  and sessions are unchanged.
- To turn the sign-in on, ask a CLA administrator for an application linked to the site's service:
  client type _Confidential_, grant type _Authorization code_, algorithm _RSA with SHA-2 256_,
  redirect URI `https://<your domain>/api/users/oidc/callback`. Then set the four `CLA_OIDC_*`
  variables of `docker-compose-production.yml`. If one is missing, the button stays hidden.

## Release notes: storage location and notes of games (`20261229_161256_game_storage_notes`)

- Adds two empty columns, `games.storage_location` and `games.notes`. No existing data changes.
- Both are shown to the Bureau and the Passe-partout in the admin only, never on the public site.

## Creating a new migration (developers)

After changing a collection's fields:

```bash
npm run payload migrate:create <short_name>
```

Review the generated `src/migrations/<date>_<short_name>.ts`. Drizzle turns renames into
drop + create, which loses data, so rewrite renames as `ALTER TABLE ... RENAME`. Test it on a
copy of a real database (steps 3 to 5), commit it with the code change, and deploy with this
procedure.
