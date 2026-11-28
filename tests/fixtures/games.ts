import type { GameCategory, Game } from '@/payload-types';

let nextId = 1;

export const aCategory = (name: string): GameCategory => ({
  id: nextId++,
  name,
  updatedAt: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
});

/** A catalogue game as the page receives it from Payload (categories populated). */
export const aGame = (overrides: Partial<Game> & Pick<Game, 'name'>): Game => ({
  id: nextId++,
  categories: [],
  copies: 1,
  availableCopies: 1,
  updatedAt: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});
