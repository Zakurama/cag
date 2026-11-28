import { randomBytes } from 'node:crypto';
import type { Payload } from 'payload';
import type { Game, User } from '@/payload-types';
import { AVAILABILITY_NOT_SET, DEFAULT_COPIES } from '@/service/games/constants';
import { PASSE_PARTOUT } from '@/service/users/constants';
import { SECONDS_PER_DAY, MILLISECONDS_PER_SECOND } from '@/utils/time/constants';
import { SEED_CATEGORIES, SEED_GAMES, SEED_LOANS, SEED_MEMBER_EMAIL } from './constants';
import type { SeedReport } from './types';

const DAY_IN_MILLISECONDS = SECONDS_PER_DAY * MILLISECONDS_PER_SECOND;
const NOON = 12;

const seedGameNames = SEED_GAMES.map((game) => game.name);
const seedBorrowers = SEED_LOANS.map((loan) => loan.borrowerName);

const inDays = (days: number) => {
  const date = new Date(Date.now() + days * DAY_IN_MILLISECONDS);
  date.setHours(NOON, 0, 0, 0);
  return date.toISOString();
};

/** Removes everything the seed created, and nothing else (matched by name). */
async function removeSeedData(payload: Payload) {
  // Returning the loans gives their copies back and cancels their reminders
  await payload.delete({ collection: 'loans', where: { borrowerName: { in: seedBorrowers } } });
  await payload.delete({
    collection: 'loanHistory',
    where: { borrowerName: { in: seedBorrowers } },
  });
  await payload.delete({ collection: 'games', where: { name: { in: seedGameNames } } });
  await payload.delete({
    collection: 'gameCategories',
    where: { name: { in: [...SEED_CATEGORIES] } },
  });
  await payload.delete({ collection: 'users', where: { email: { equals: SEED_MEMBER_EMAIL } } });
}

async function createSeedMember(payload: Payload): Promise<User> {
  return payload.create({
    collection: 'users',
    data: {
      email: SEED_MEMBER_EMAIL,
      // Nobody signs in with this account: it only records the seed loans
      password: randomBytes(24).toString('hex'),
      role: PASSE_PARTOUT,
      _verified: true,
    },
    disableVerificationEmail: true,
  });
}

/**
 * Fills a local database with games covering the catalogue's edge cases, open loans in every
 * state and returned loans. Goes through the Local API, so stock, reminders and history follow
 * the real rules. Does nothing if the seed data is already there, unless `reset` is set.
 */
export async function seed(payload: Payload, { reset }: { reset: boolean }): Promise<SeedReport> {
  const existing = await payload.count({
    collection: 'games',
    where: { name: { in: seedGameNames } },
  });
  if (existing.totalDocs > 0 && !reset) {
    return { categories: 0, games: 0, openLoans: 0, returnedLoans: 0, skipped: true };
  }
  if (reset) await removeSeedData(payload);

  const member = await createSeedMember(payload);

  const categoryIds = new Map<string, number>();
  for (const name of SEED_CATEGORIES) {
    const category = await payload.create({ collection: 'gameCategories', data: { name } });
    categoryIds.set(name, category.id);
  }

  const games = new Map<string, Game>();
  for (const { shows: _shows, categories, copies, ...fields } of SEED_GAMES) {
    const game = await payload.create({
      collection: 'games',
      data: {
        ...fields,
        categories: categories.map((name) => categoryIds.get(name)!),
        copies: copies ?? DEFAULT_COPIES,
        availableCopies: AVAILABILITY_NOT_SET,
      },
    });
    games.set(game.name, game);
  }

  let returnedLoans = 0;
  for (const { games: gameNames, returnInDays, returned, ...borrower } of SEED_LOANS) {
    const loan = await payload.create({
      collection: 'loans',
      data: {
        ...borrower,
        games: gameNames.map((name) => games.get(name)!.id),
        returnDate: inDays(returnInDays),
      },
      user: member,
    });
    if (returned) {
      await payload.delete({ collection: 'loans', id: loan.id, user: member });
      returnedLoans++;
    }
  }

  return {
    categories: SEED_CATEGORIES.length,
    games: SEED_GAMES.length,
    openLoans: SEED_LOANS.length - returnedLoans,
    returnedLoans,
    skipped: false,
  };
}
