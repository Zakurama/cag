import type { Game } from '@/payload-types';

export type SortDirection = 'asc' | 'desc';

/** The catalogue columns games can be sorted by. */
export type SortColumn =
  | 'name'
  | 'categories'
  | 'duration'
  | 'players'
  | 'availability'
  | 'deposit';

/** Orders two games for one column in one direction. */
export interface GameComparator {
  direction: SortDirection;
  compare: (a: Game, b: Game) => number;
}
