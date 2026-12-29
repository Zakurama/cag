import type { User } from '@/payload-types';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestPayload, type TestPayload } from './harness';

let t: TestPayload;
let bureau: User;
let passePartout: User;
let guest: User;
let gameId: number;
let categoryId: number;

beforeAll(async () => {
  t = await createTestPayload();
  bureau = await t.createUser('bureau');
  passePartout = await t.createUser('passePartout');
  guest = await t.createUser('guest');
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

type Role = 'anonymous' | 'guest' | 'passePartout' | 'bureau';
const as = (role: Role) => ({
  overrideAccess: false,
  user: { anonymous: undefined, guest, passePartout, bureau }[role],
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
  it.each<Role>(['anonymous', 'guest', 'passePartout', 'bureau'])(
    'can be browsed by %s',
    async (role) => {
      const games = await t.payload.find({ collection: 'games', ...as(role) });
      const categories = await t.payload.find({ collection: 'gameCategories', ...as(role) });

      expect([games.totalDocs, categories.totalDocs]).toEqual([1, 1]);
    },
  );

  it.each<[Role, boolean]>([
    ['anonymous', false],
    ['guest', false],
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
    ['guest', false],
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

  it.each<[Role, boolean]>([
    ['anonymous', false],
    ['guest', false],
    ['passePartout', true],
    ['bureau', true],
  ])('can be consulted by %s: %s', async (role, expected) => {
    const consult = () => t.payload.find({ collection: 'loans', ...as(role) });

    expect(await allowed(consult)).toBe(expected);
  });

  it('cannot be changed or returned by a guest', async () => {
    const loan = await t.payload.create({
      collection: 'loans',
      data: { games: [gameId], borrowerName: 'Zoé', returnDate: '2099-01-01T00:00:00.000Z' },
      user: bureau,
    });
    const change = () =>
      t.payload.update({
        collection: 'loans',
        id: loan.id,
        data: { borrowerName: 'X' },
        ...as('guest'),
      });
    const giveBack = () => t.payload.delete({ collection: 'loans', id: loan.id, ...as('guest') });

    expect([await allowed(change), await allowed(giveBack)]).toEqual([false, false]);
  });
});

describe('loan history', () => {
  it.each<[Role, boolean]>([
    ['anonymous', false],
    ['guest', false],
    ['passePartout', true],
    ['bureau', true],
  ])('can be consulted by %s: %s', async (role, expected) => {
    const consult = () => t.payload.find({ collection: 'loanHistory', ...as(role) });

    expect(await allowed(consult)).toBe(expected);
  });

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

  it("a guest can open their own account but not anyone else's, nor list accounts", async () => {
    const open = (id: number) => () =>
      t.payload.findByID({ collection: 'users', id, ...as('guest') });
    const list = () => t.payload.find({ collection: 'users', ...as('guest') });

    expect([
      await allowed(open(guest.id)),
      await allowed(open(bureau.id)),
      await allowed(list),
    ]).toEqual([true, false, false]);
  });

  it('a guest cannot promote themself, the bureau can', async () => {
    const candidate = await t.createUser('guest');
    const promote = (user: User) => () =>
      t.payload.update({
        collection: 'users',
        id: candidate.id,
        data: { role: 'passePartout' },
        overrideAccess: false,
        user,
      });

    expect([await allowed(promote(candidate)), await allowed(promote(bureau))]).toEqual([
      false,
      true,
    ]);
  });

  it('a guest cannot unlock an account blocked after failed sign-ins', async () => {
    const unlock = (role: Role) => () =>
      t.payload.unlock({
        collection: 'users',
        data: { email: bureau.email, password: '' },
        ...as(role),
        req: { user: as(role).user },
      });

    expect([await allowed(unlock('guest')), await allowed(unlock('bureau'))]).toEqual([
      false,
      true,
    ]);
  });
});

describe('admin panel', () => {
  const signIn = async (user: User) => {
    const { token } = await t.payload.login({
      collection: 'users',
      data: { email: user.email, password: 'password' },
    });
    return { Authorization: `JWT ${token}` };
  };

  it.each<[Exclude<Role, 'anonymous'>, boolean]>([
    ['guest', false],
    ['passePartout', true],
    ['bureau', true],
  ])('can be opened by %s: %s', async (role, expected) => {
    const response = await t.request('/api/access', {
      headers: await signIn(as(role).user as User),
    });

    expect(Boolean((await response.json()).canAccessAdmin)).toBe(expected);
  });

  it.each<[Exclude<Role, 'anonymous'>, number]>([
    ['guest', 401],
    ['bureau', 200],
  ])('lets %s run the pending jobs: %i', async (role, expected) => {
    const response = await t.request('/api/payload-jobs/run', {
      headers: await signIn(as(role).user as User),
    });

    expect(response.status).toBe(expected);
  });

  it('hides who is editing what from guests, who cannot lock documents either', async () => {
    const readLocks = (role: Role) => () =>
      t.payload.find({ collection: 'payload-locked-documents', ...as(role) });
    const lock = () =>
      t.payload.create({
        collection: 'payload-locked-documents',
        data: {
          document: { relationTo: 'games', value: gameId },
          user: { relationTo: 'users', value: guest.id },
        },
        ...as('guest'),
      });

    expect([
      await allowed(readLocks('guest')),
      await allowed(lock),
      await allowed(readLocks('passePartout')),
    ]).toEqual([false, false, true]);
  });
});
