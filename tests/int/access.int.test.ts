import type { User } from '@/payload-types';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestPayload, type TestPayload } from './harness';

let t: TestPayload;
let bureau: User;
let passePartout: User;
let gameId: number;
let categoryId: number;

beforeAll(async () => {
  t = await createTestPayload();
  bureau = await t.createUser('bureau');
  passePartout = await t.createUser('passePartout');
  const category = await t.payload.create({ collection: 'gameCategories', data: { name: 'Duo' } });
  categoryId = category.id;
  const game = await t.payload.create({
    collection: 'games',
    data: { name: '7 Wonders Duel', categories: [categoryId], copies: 5, availableCopies: -1 },
  });
  gameId = game.id;
});

afterAll(async () => {
  await t.destroy();
});

type Role = 'anonymous' | 'passePartout' | 'bureau';
const as = (role: Role) => ({
  overrideAccess: false,
  user: role === 'anonymous' ? undefined : role === 'bureau' ? bureau : passePartout,
});

const allowed = async (action: () => Promise<unknown>) =>
  action().then(
    () => true,
    (error: { name?: string }) => {
      if (error.name === 'Forbidden') return false;
      throw error;
    },
  );

describe('public catalogue', () => {
  it.each<Role>(['anonymous', 'passePartout', 'bureau'])('can be browsed by %s', async (role) => {
    const games = await t.payload.find({ collection: 'games', ...as(role) });
    const categories = await t.payload.find({ collection: 'gameCategories', ...as(role) });

    expect([games.totalDocs, categories.totalDocs]).toEqual([1, 1]);
  });

  it.each<[Role, boolean]>([
    ['anonymous', false],
    ['passePartout', false],
    ['bureau', true],
  ])('can be edited by %s: %s', async (role, expected) => {
    const editGame = () =>
      t.payload.update({ collection: 'games', id: gameId, data: { deposit: 10 }, ...as(role) });
    const addCategory = () =>
      t.payload.create({
        collection: 'gameCategories',
        data: { name: `Cat ${role}` },
        ...as(role),
      });

    expect([await allowed(editGame), await allowed(addCategory)]).toEqual([expected, expected]);
  });
});

describe('loans', () => {
  it.each<[Role, boolean]>([
    ['anonymous', false],
    ['passePartout', true],
    ['bureau', true],
  ])('can be recorded by %s: %s', async (role, expected) => {
    const record = () =>
      t.payload.create({
        collection: 'loans',
        data: { games: [gameId], borrowerName: role, returnDate: '2099-01-01T00:00:00.000Z' },
        ...as(role),
      });

    expect(await allowed(record)).toBe(expected);
  });

  it('are hidden from anonymous visitors', async () => {
    expect(await allowed(() => t.payload.find({ collection: 'loans', ...as('anonymous') }))).toBe(
      false,
    );
  });
});

describe('loan history', () => {
  it('cannot be rewritten, even by the bureau', async () => {
    const write = () =>
      t.payload.create({
        collection: 'loanHistory',
        data: { games: [gameId], borrowerName: 'X', returnDate: '2099-01-01T00:00:00.000Z' },
        ...as('bureau'),
      });

    expect(await allowed(write)).toBe(false);
  });
});

describe('members', () => {
  it("a passe-partout can open their own account but not anyone else's", async () => {
    const open = (id: number) => () =>
      t.payload.findByID({ collection: 'users', id, ...as('passePartout') });

    expect([await allowed(open(passePartout.id)), await allowed(open(bureau.id))]).toEqual([
      true,
      false,
    ]);
  });

  it('only the bureau can create accounts', async () => {
    const create = (role: Role) => () =>
      t.payload.create({
        collection: 'users',
        data: { email: `new-${role}@example.com`, password: 'password', role: 'bureau' },
        disableVerificationEmail: true,
        ...as(role),
      });

    expect([await allowed(create('passePartout')), await allowed(create('bureau'))]).toEqual([
      false,
      true,
    ]);
  });
});
