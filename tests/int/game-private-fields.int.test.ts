import type { User } from '@/payload-types';
import { getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import config from '@/payload.config';
import { getGames } from '@/service/data';
import { createTestPayload, type TestPayload } from './harness';

// getGames opens the app's own configuration: point it at a private database before it loads
vi.hoisted(() => {
  process.env.DATABASE_URI = ':memory:';
});
// Next.js runtime boundary: the catalogue cache lives in the Next.js server
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn(), revalidateTag: vi.fn() }));

const STORAGE = 'Armoire secrète';
const NOTES = 'Manque une carte diplomate';

const createGameIn = async (payload: Payload) => {
  const category = await payload.create({ collection: 'gameCategories', data: { name: 'Cartes' } });
  return payload.create({
    collection: 'games',
    data: {
      name: 'Dominion',
      categories: [category.id],
      copies: 1,
      availableCopies: -1,
      storageLocation: STORAGE,
      notes: NOTES,
    },
  });
};

type Role = 'anonymous' | User['role'];
const OUTSIDERS: Role[] = ['anonymous', 'guest'];
const MEMBERS: Role[] = ['passePartout', 'bureau'];

let t: TestPayload;
let gameId: number;
const headers = {} as Record<Role, Record<string, string>>;

beforeAll(async () => {
  t = await createTestPayload();
  gameId = (await createGameIn(t.payload)).id;
  headers.anonymous = {};
  for (const role of ['guest', 'passePartout', 'bureau'] as const) {
    const { email } = await t.createUser(role);
    const { token } = await t.payload.login({
      collection: 'users',
      data: { email, password: 'password' },
    });
    headers[role] = { Authorization: `JWT ${token}` };
  }
});

afterAll(async () => {
  await t.destroy();
});

const get = (role: Role, path: string) => t.request(path, { headers: headers[role] });

describe('storage location and notes of a game', () => {
  it.each(OUTSIDERS)('are absent from what %s reads', async (role) => {
    const list = await (await get(role, '/api/games')).text();
    const single = await (await get(role, `/api/games/${gameId}`)).text();

    expect(list).toContain('Dominion');
    expect(single).toContain('Dominion');
    expect(list + single).not.toContain(STORAGE);
    expect(list + single).not.toContain(NOTES);
  });

  it.each(MEMBERS)('are shown to %s', async (role) => {
    const game = await (await get(role, `/api/games/${gameId}`)).json();

    expect(game).toMatchObject({ storageLocation: STORAGE, notes: NOTES });
  });

  it.each(OUTSIDERS)('cannot be guessed by %s through filters', async (role) => {
    const byStorage = await get(role, '/api/games?where[storageLocation][like]=Armoire');
    const byNotes = await get(role, '/api/games?where[notes][like]=Manque');

    expect([byStorage.status, byNotes.status]).toEqual([400, 400]);
  });

  it.each(OUTSIDERS)('cannot be used by %s to sort', async (role) => {
    const response = await get(role, '/api/games?sort=storageLocation');

    expect(response.status).toBe(400);
  });

  it('can be filtered on by a member', async () => {
    const response = await get('passePartout', '/api/games?where[notes][like]=diplomate');

    expect((await response.json()).totalDocs).toBe(1);
  });
});

describe('the public catalogue page', () => {
  it('never receives them, even though it reads the database on the server', async () => {
    // A second database in this process: Payload would think its schema is already there
    vi.stubEnv('PAYLOAD_FORCE_DRIZZLE_PUSH', 'true');
    const payload = await getPayload({ config });
    await createGameIn(payload);

    const [game] = await getGames();

    expect(game).toMatchObject({ name: 'Dominion', categories: [{ name: 'Cartes' }] });
    expect(game).not.toHaveProperty('storageLocation');
    expect(game).not.toHaveProperty('notes');
    await payload.destroy();
    vi.unstubAllEnvs();
  });
});
