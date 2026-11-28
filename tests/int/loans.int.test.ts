import type { Game, User } from '@/payload-types';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestPayload, type TestPayload } from './harness';

let t: TestPayload;
let member: User;
let categoryId: number;

beforeAll(async () => {
  t = await createTestPayload();
  member = await t.createUser('passePartout');
  const category = await t.payload.create({
    collection: 'gameCategories',
    data: { name: 'Ambiance' },
  });
  categoryId = category.id;
});

afterAll(async () => {
  await t.destroy();
});

const createGame = (name: string, copies = 1) =>
  t.payload.create({
    collection: 'games',
    data: { name, categories: [categoryId], copies, availableCopies: -1 },
  });

const availability = async (game: Game) =>
  (await t.payload.findByID({ collection: 'games', id: game.id })).availableCopies;

const inDays = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const borrow = (games: Game[], extra: { borrowerEmail?: string } = {}) =>
  t.payload.create({
    collection: 'loans',
    data: {
      games: games.map((g) => g.id),
      borrowerName: 'Alice',
      returnDate: inDays(7),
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

  it('reserves added games and frees removed ones when the loan is edited', async () => {
    const azul = await createGame('Azul', 1);
    const splendor = await createGame('Splendor', 1);
    const loan = await borrow([azul]);

    await t.payload.update({
      collection: 'loans',
      id: loan.id,
      data: { games: [splendor.id] },
      user: member,
    });

    expect([await availability(azul), await availability(splendor)]).toEqual([1, 0]);
  });

  it('can extend the return date of a loan whose games have no copy left', async () => {
    const patchwork = await createGame('Patchwork', 1);
    const loan = await borrow([patchwork]);
    const newReturnDate = inDays(14);

    const extended = await t.payload.update({
      collection: 'loans',
      id: loan.id,
      data: { returnDate: newReturnDate },
      user: member,
    });

    expect(extended.returnDate).toBe(newReturnDate);
    expect(await availability(patchwork)).toBe(0);
  });

  it('still refuses adding a game with no copy left while editing a loan', async () => {
    const hanabi = await createGame('Hanabi', 1);
    const kingdomino = await createGame('Kingdomino', 1);
    const loan = await borrow([hanabi]);
    await borrow([kingdomino]);

    await expect(
      t.payload.update({
        collection: 'loans',
        id: loan.id,
        data: { games: [hanabi.id, kingdomino.id] },
        user: member,
      }),
    ).rejects.toMatchObject({ name: 'ValidationError' });
  });
});

describe('returning a loan', () => {
  const returnBorrow = (id: number) => t.payload.delete({ collection: 'loans', id, user: member });

  it('frees every game of the loan', async () => {
    const carcassonne = await createGame('Carcassonne', 1);
    const takenoko = await createGame('Takenoko', 2);
    const loan = await borrow([carcassonne, takenoko]);

    await returnBorrow(loan.id);

    expect([await availability(carcassonne), await availability(takenoko)]).toEqual([1, 2]);
  });

  it('archives the loan in the history', async () => {
    const quarto = await createGame('Quarto', 1);
    const loan = await t.payload.create({
      collection: 'loans',
      data: { games: [quarto.id], borrowerName: 'Bob', returnDate: inDays(3) },
      user: member,
    });

    await returnBorrow(loan.id);

    const history = await t.payload.find({
      collection: 'loanHistory',
      where: { borrowerName: { equals: 'Bob' } },
      depth: 0,
    });
    expect(history.docs).toEqual([
      expect.objectContaining({
        games: [quarto.id],
        returnDate: loan.returnDate,
        createdBy: member.id,
      }),
    ]);
  });
});
