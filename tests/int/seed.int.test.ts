import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { seed } from '../../scripts/seed/seed';
import { SEED_GAMES } from '../../scripts/seed/constants';
import { createTestPayload, type TestPayload } from './harness';

let t: TestPayload;

beforeAll(async () => {
  t = await createTestPayload();
});

afterAll(async () => {
  await t.destroy();
});

const availability = async () => {
  const games = await t.payload.find({ collection: 'games', pagination: false, depth: 0 });
  return Object.fromEntries(games.docs.map((g) => [g.name, g.availableCopies]));
};

describe('seeding the local database', () => {
  it('creates the catalogue, open loans and the loan history', async () => {
    const report = await seed(t.payload, { reset: false });

    expect(report).toEqual({
      categories: 9,
      games: SEED_GAMES.length,
      openLoans: 4,
      returnedLoans: 2,
      skipped: false,
    });
  });

  it('reserves copies for the open loans only', async () => {
    expect(await availability()).toMatchObject({
      Gloomhaven: 0,
      Pandemic: 0,
      Takenoko: 1,
      Hanabi: 0,
      Dixit: 1,
      Catan: 3,
    });
  });

  it('archives the returned loans', async () => {
    const history = await t.payload.find({ collection: 'loanHistory', depth: 0 });

    expect(history.docs.map((loan) => loan.borrowerName).sort()).toEqual([
      'Emma Leroy',
      'Farid Haddad',
    ]);
  });

  it('does nothing when the seed data is already there', async () => {
    const report = await seed(t.payload, { reset: false });

    expect(report.skipped).toBe(true);
    expect((await t.payload.count({ collection: 'games' })).totalDocs).toBe(SEED_GAMES.length);
  });

  it('recreates the seed data from scratch with reset', async () => {
    await seed(t.payload, { reset: true });

    expect((await t.payload.count({ collection: 'games' })).totalDocs).toBe(SEED_GAMES.length);
    expect((await t.payload.count({ collection: 'loans' })).totalDocs).toBe(4);
    expect((await t.payload.count({ collection: 'loanHistory' })).totalDocs).toBe(2);
    expect((await availability()).Pandemic).toBe(0);
  });
});
