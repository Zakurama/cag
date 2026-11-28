import { Jeux } from '@/payload-types';

type SortDirection = 'asc' | 'desc' | null;
export type Column =
  | 'name'
  | 'categories'
  | 'duration'
  | 'players'
  | 'availability'
  | 'deposit';

export const indexToColumn: Record<number, Column> = {
  0: 'name',
  1: 'categories',
  2: 'duration',
  3: 'players',
  4: 'availability',
  5: 'deposit',
};

export interface SortState {
  direction: SortDirection;
  compare: (a: Jeux, b: Jeux) => number;
}

export class NameColumn implements SortState {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  compare(a: Jeux, b: Jeux) {
    return this.direction === 'asc'
      ? a.name.localeCompare(b.name)
      : b.name.localeCompare(a.name);
  }
}

export class CategoryColumn implements SortState {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  // compare the alphabetically sorted, comma-joined category names
  compare(a: Jeux, b: Jeux) {
    const categories = (game: Jeux) =>
      game.categorie
        .filter((c) => typeof c === 'object')
        .map((c) => c.name)
        .sort((x, y) => x.localeCompare(y))
        .join(', ');
    const catA = categories(a);
    const catB = categories(b);

    return this.direction === 'asc'
      ? catA.localeCompare(catB)
      : catB.localeCompare(catA);
  }
}

export class DurationColumn implements SortState {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  compare(a: Jeux, b: Jeux) {
    // Time
    const valA =
      this.direction === 'desc' ? a.maxPlayingTime : a.minPlayingTime;
    const valB =
      this.direction === 'desc' ? b.maxPlayingTime : b.minPlayingTime;

    // Handle null/undefined -> push to bottom
    if (valA == null && valB == null) return 0;
    if (valA == null) return 1; // A goes after B
    if (valB == null) return -1; // B goes after A

    // Compare valid numbers
    return this.direction === 'asc' ? valA - valB : valB - valA;
  }
}

export class PlayersColumn implements SortState {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  // Like durations: ascending by minimum players, descending by maximum players
  compare(a: Jeux, b: Jeux) {
    const players = (game: Jeux) =>
      this.direction === 'asc'
        ? (game.nbMinPlayers ?? game.nbMaxPlayers)
        : (game.nbMaxPlayers ?? game.nbMinPlayers);
    const valA = players(a);
    const valB = players(b);

    // Unknown player counts go to the bottom
    if (valA == null && valB == null) return 0;
    if (valA == null) return 1;
    if (valB == null) return -1;

    return this.direction === 'asc' ? valA - valB : valB - valA;
  }
}

export class AvailabilityColumn implements SortState {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  compare(a: Jeux, b: Jeux) {
    return this.direction === 'asc'
      ? a.nbGamesAvailable - b.nbGamesAvailable
      : b.nbGamesAvailable - a.nbGamesAvailable;
  }
}

export class DepositColumn implements SortState {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  compare(a: Jeux, b: Jeux) {
    const valA = a.deposit ?? 0;
    const valB = b.deposit ?? 0;

    return this.direction === 'asc' ? valA - valB : valB - valA;
  }
}

export class SortStateFactory {
  static create(column: Column | null, direction: SortDirection): SortState {
    switch (column) {
      case 'name':
        return new NameColumn(direction);
      case 'categories':
        return new CategoryColumn(direction);
      case 'duration':
        return new DurationColumn(direction);
      case 'players':
        return new PlayersColumn(direction);
      case 'availability':
        return new AvailabilityColumn(direction);
      case 'deposit':
        return new DepositColumn(direction);
      default:
        // Return a default SortState that doesn't change order
        return {
          direction: direction,
          compare: () => 0,
        };
    }
  }
}
