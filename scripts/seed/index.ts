/**
 * Fills the local database with edge-case games and loans: `npm run seed`
 * (`npm run seed:reset` deletes the seed data and recreates it).
 */
import config from '@payload-config';
import { getPayload } from 'payload';
import { seed } from './seed';

// `payload run` exits as soon as this module is imported, so the work happens at the top level.
if (process.env.NODE_ENV === 'production') {
  throw new Error('Refusing to seed with NODE_ENV=production: the seed is for local databases.');
}
// `payload run` only forwards positional arguments, hence `reset` rather than `--reset`
const reset = process.argv.includes('reset');
const payload = await getPayload({ config });

const report = await seed(payload, { reset });
payload.logger.info(
  report.skipped
    ? 'Seed data already present: nothing to do (use `npm run seed:reset` to recreate it).'
    : `Seeded ${report.games} games in ${report.categories} categories, ${report.openLoans} open loans and ${report.returnedLoans} returned loans.`,
);
await payload.destroy();
