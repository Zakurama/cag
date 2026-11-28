import type { CategoriesJeux, Jeux } from '@/payload-types';

let nextId = 1;

export const aCategory = (name: string): CategoriesJeux => ({
  id: nextId++,
  name,
  updatedAt: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
});

/** A catalogue game as the page receives it from Payload (categories populated). */
export const aGame = (overrides: Partial<Jeux> & Pick<Jeux, 'name'>): Jeux => ({
  id: nextId++,
  categorie: [],
  nbGames: 1,
  nbGamesAvailable: 1,
  updatedAt: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});
