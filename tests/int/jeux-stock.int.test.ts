import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestPayload, type TestPayload } from './harness';

let t: TestPayload;
let categoryId: number;

beforeAll(async () => {
  t = await createTestPayload();
  const category = await t.payload.create({
    collection: 'categoriesJeux',
    data: { name: 'Stratégie' },
  });
  categoryId = category.id;
});

afterAll(async () => {
  await t.destroy();
});

const createGame = (nbGames: number) =>
  t.payload.create({
    collection: 'jeux',
    data: { name: 'Catan', categorie: [categoryId], nbGames, nbGamesAvailable: -1 },
  });

describe('game stock', () => {
  it('starts with every copy available', async () => {
    const game = await createGame(3);

    expect(game.nbGamesAvailable).toBe(3);
  });

  it('shifts availability by the change in copies', async () => {
    const game = await createGame(3);

    const updated = await t.payload.update({
      collection: 'jeux',
      id: game.id,
      data: { nbGames: 5 },
    });

    expect(updated.nbGamesAvailable).toBe(5);
  });
});
