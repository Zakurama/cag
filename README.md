# Centr'All Games Website

This website was developed for **Centr'All Games**, the board game association of the **École Centrale de Lille**.  
It showcases the association’s activities, lists available games, and allows members to explore rules and information for each game.  
Administrators can also manage game borrowing directly from the admin interface.

**Admins of the site:** the French user guide is [docs/admin-guide.md](docs/admin-guide.md)
(accounts and roles, games, loans and reminder emails).

## Quick start

The site can be deployed easily using Docker by building and publishing an image from the provided `Dockerfile`.

## Quick Start - local setup

To spin up this project locally, follow these steps:

### Development

You need Node.js 24.22.3 or newer (Payload's minimum), with npm.

1. First clone the repo if you have not done so already
2. `cd cag && cp .env.example .env` to copy the example environment variables. For the `PAYLOAD_SECRET` copy the output of `openssl rand -hex 16 | cut -c1-24`. Also add relevant values for `SMTP_HOST` and `SMTP_PORT`. If your production and development environment need different environment variables, create a `.env.local` for development only variables.
3. Set up a local smtp server (for example [fake-smtp-server](https://github.com/gessnerfl/fake-smtp-server)) and modify local environment variables according. You can activate SMTP authentication by uncommenting auth related properties in `src/payload.config.ts` and by adding the relevant environment variables
4. `npm install && npm run dev` to install dependencies and start the dev server
5. Open `http://localhost:3000` to open the app in your browser

That's it! Changes made in `./src` will be reflected in your app. Go to `http://localhost:3000/admin` to login and create your first admin user.

To fill your local database with games and loans covering every display edge case (accents,
long names, durations, unlimited players, lent stock, overdue loans...), run `npm run seed`.
`npm run seed:reset` deletes that data and recreates it; your own data is never touched.

### Production

When pushing on main, a github workflow pushes the application's image to this repository packages.

The build needs no database: the home page is prerendered as static HTML, and `/games` is a
prerendered shell whose catalogue is read at request time from a server cache, refreshed as soon
as a game, category or loan changes in the admin. To build and run the standalone server
locally:

```sh
./build.sh
DATABASE_URI=file:/path/to/cag.db PAYLOAD_SECRET=... node .next/standalone/server.js
```

Run a single server process per database: the catalogue cache lives in its memory.

### Database

This project uses SQLite for simplicity.

Schema changes ship as migrations in `src/migrations/`. To apply them to the production database, follow [docs/operations/database-migrations.md](docs/operations/database-migrations.md).

If you wish to switch to another database, refer to the Payload documentation: https://payloadcms.com/docs/database/overview
After changing the database adapter, remember to update:

- Dockerfile
- src/payload.config.ts
- .env
