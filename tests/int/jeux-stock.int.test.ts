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

  it('refuses to remove copies that are currently borrowed', async () => {
    const member = await t.createUser('passePartout');
    const game = await createGame(2);
    for (const borrowerName of ['Alice', 'Bob']) {
      await t.payload.create({
        collection: 'emprunts',
        data: { games: [game.id], borrowerName, dateRetour: '2099-01-01T00:00:00.000Z' },
        user: member,
      });
    }

    await expect(
      t.payload.update({ collection: 'jeux', id: game.id, data: { nbGames: 1 } }),
    ).rejects.toThrow('Le nombre de jeux disponibles ne peut pas être négatif.');
  });
});
