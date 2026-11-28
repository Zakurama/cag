import type { Jeux, User } from '@/payload-types';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestPayload, type TestPayload } from './harness';

let t: TestPayload;
let member: User;
let categoryId: number;

beforeAll(async () => {
  t = await createTestPayload();
  member = await t.createUser('passePartout');
  const category = await t.payload.create({
    collection: 'categoriesJeux',
    data: { name: 'Ambiance' },
  });
  categoryId = category.id;
});

afterAll(async () => {
  await t.destroy();
});

const createGame = (name: string, nbGames = 1) =>
  t.payload.create({
    collection: 'jeux',
    data: { name, categorie: [categoryId], nbGames, nbGamesAvailable: -1 },
  });

const availability = async (game: Jeux) =>
  (await t.payload.findByID({ collection: 'jeux', id: game.id })).nbGamesAvailable;

const inDays = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const borrow = (games: Jeux[], extra: { borrower?: string } = {}) =>
  t.payload.create({
    collection: 'emprunts',
    data: {
      games: games.map((g) => g.id),
      borrowerName: 'Alice',
      dateRetour: inDays(7),
      ...extra,
    },
    user: member,
  });

describe('borrowing games', () => {
  it('reserves one copy of each borrowed game', async () => {
    const dixit = await createGame('Dixit', 2);
    const codenames = await createGame('Codenames', 1);

    await borrow([dixit, codenames]);

    expect([await availability(dixit), await availability(codenames)]).toEqual([1, 0]);
  });

  it('refuses a game that has no copy left', async () => {
    const skyjo = await createGame('Skyjo', 1);
    await borrow([skyjo]);

    await expect(borrow([skyjo])).rejects.toMatchObject({ name: 'ValidationError' });
    expect(await availability(skyjo)).toBe(0);
  });

  it('reserves added games and frees removed ones when the borrow is edited', async () => {
    const azul = await createGame('Azul', 1);
    const splendor = await createGame('Splendor', 1);
    const emprunt = await borrow([azul]);

    await t.payload.update({
      collection: 'emprunts',
      id: emprunt.id,
      data: { games: [splendor.id] },
      user: member,
    });

    expect([await availability(azul), await availability(splendor)]).toEqual([1, 0]);
  });

});
