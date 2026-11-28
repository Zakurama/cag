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


  it('can extend the return date of a borrow whose games have no copy left', async () => {
    const patchwork = await createGame('Patchwork', 1);
    const emprunt = await borrow([patchwork]);
    const newReturnDate = inDays(14);

    const extended = await t.payload.update({
      collection: 'emprunts',
      id: emprunt.id,
      data: { dateRetour: newReturnDate },
      user: member,
    });

    expect(extended.dateRetour).toBe(newReturnDate);
    expect(await availability(patchwork)).toBe(0);
  });

  it('still refuses adding a game with no copy left while editing a borrow', async () => {
    const hanabi = await createGame('Hanabi', 1);
    const kingdomino = await createGame('Kingdomino', 1);
    const emprunt = await borrow([hanabi]);
    await borrow([kingdomino]);

    await expect(
      t.payload.update({
        collection: 'emprunts',
        id: emprunt.id,
        data: { games: [hanabi.id, kingdomino.id] },
        user: member,
      }),
    ).rejects.toMatchObject({ name: 'ValidationError' });
  });
});

describe('returning a borrow', () => {
  const returnBorrow = (id: number) =>
    t.payload.delete({ collection: 'emprunts', id, user: member });

  it('frees every game of the borrow', async () => {
    const carcassonne = await createGame('Carcassonne', 1);
    const takenoko = await createGame('Takenoko', 2);
    const emprunt = await borrow([carcassonne, takenoko]);

    await returnBorrow(emprunt.id);

    expect([await availability(carcassonne), await availability(takenoko)]).toEqual([1, 2]);
  });

  it('archives the borrow in the history', async () => {
    const quarto = await createGame('Quarto', 1);
    const emprunt = await t.payload.create({
      collection: 'emprunts',
      data: { games: [quarto.id], borrowerName: 'Bob', dateRetour: inDays(3) },
      user: member,
    });

    await returnBorrow(emprunt.id);

    const history = await t.payload.find({
      collection: 'historiqueEmprunt',
      where: { borrowerName: { equals: 'Bob' } },
      depth: 0,
    });
    expect(history.docs).toEqual([
      expect.objectContaining({ games: [quarto.id], dateRetour: emprunt.dateRetour, createdBy: member.id }),
    ]);
  });
});
