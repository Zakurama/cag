import type { Game, User } from '@/payload-types';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestPayload, type TestPayload } from './harness';

// Next.js runtime boundary: the catalogue cache lives in the Next.js server
const nextCache = vi.hoisted(() => ({ revalidateTag: vi.fn() }));
vi.mock('next/cache', () => nextCache);

let t: TestPayload;
let member: User;
let categoryId: number;

beforeAll(async () => {
  t = await createTestPayload();
  member = await t.createUser('passePartout');
  categoryId = (await t.payload.create({ collection: 'gameCategories', data: { name: 'Duo' } })).id;
});

beforeEach(() => {
  nextCache.revalidateTag.mockClear();
});

afterAll(async () => {
  await t.destroy();
});

const createGame = (name: string): Promise<Game> =>
  t.payload.create({
    collection: 'games',
    data: { name, categories: [categoryId], copies: 1, availableCopies: -1 },
  });

const catalogueInvalidated = () =>
  expect(nextCache.revalidateTag).toHaveBeenCalledWith('catalogue', { expire: 0 });

describe('the cached catalogue is invalidated when', () => {
  it('a game is added', async () => {
    await createGame('Azul');

    catalogueInvalidated();
  });

  it('a game is edited', async () => {
    const game = await createGame('Akropolis');
    nextCache.revalidateTag.mockClear();

    await t.payload.update({ collection: 'games', id: game.id, data: { deposit: 10 } });

    catalogueInvalidated();
  });

  it('a game is removed', async () => {
    const game = await createGame('Hive');
    nextCache.revalidateTag.mockClear();

    await t.payload.delete({ collection: 'games', id: game.id });

    catalogueInvalidated();
  });

  it('a category is renamed', async () => {
    await t.payload.update({
      collection: 'gameCategories',
      id: categoryId,
      data: { name: 'Deux joueurs' },
    });

    catalogueInvalidated();
  });

  it('a game is lent, then returned', async () => {
    const game = await createGame('Jaipur');
    nextCache.revalidateTag.mockClear();

    const loan = await t.payload.create({
      collection: 'loans',
      data: { games: [game.id], borrowerName: 'Alice', returnDate: '2099-01-01T00:00:00.000Z' },
      user: member,
    });
    catalogueInvalidated();

    nextCache.revalidateTag.mockClear();
    await t.payload.delete({ collection: 'loans', id: loan.id, user: member });
    catalogueInvalidated();
  });
});
