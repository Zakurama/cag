import { getPayload } from 'payload';
import { expect, it, vi } from 'vitest';
import config from '@/payload.config';
import { getGames } from '@/service/data';

// getGames opens the app's own configuration: point it at a private database before it loads
vi.hoisted(() => {
  process.env.DATABASE_URI = ':memory:';
});
// Next.js runtime boundary: the catalogue cache lives in the Next.js server
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn(), revalidateTag: vi.fn() }));

it('lists the catalogue in French alphabetical order, whatever the accents and capitals', async () => {
  const payload = await getPayload({ config });
  const { id } = await payload.create({ collection: 'gameCategories', data: { name: 'Cartes' } });
  for (const name of ['Zombicide', 'Élixir', 'Dixit', 'échecs', 'Fluxx', 'Ecosystem']) {
    await payload.create({
      collection: 'games',
      data: { name, categories: [id], copies: 1, availableCopies: -1 },
    });
  }

  const names = (await getGames()).map((game) => game.name);

  expect(names).toEqual(['Dixit', 'échecs', 'Ecosystem', 'Élixir', 'Fluxx', 'Zombicide']);
  await payload.destroy();
});
