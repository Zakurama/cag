import type { Game } from '@/payload-types';
import { TEXT_LOCALE } from './constants';
import type { GameComparator, SortColumn, SortDirection } from './types';

const compareText = (a: string, b: string) => a.localeCompare(b, TEXT_LOCALE);

export class NameColumn implements GameComparator {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  compare(a: Game, b: Game) {
    return this.direction === 'asc' ? compareText(a.name, b.name) : compareText(b.name, a.name);
  }
}

export class CategoryColumn implements GameComparator {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  // compare the alphabetically sorted, comma-joined category names
  compare(a: Game, b: Game) {
    const categories = (game: Game) =>
      game.categories
        .filter((c) => typeof c === 'object')
        .map((c) => c.name)
        .sort(compareText)
        .join(', ');
    const catA = categories(a);
    const catB = categories(b);

    return this.direction === 'asc' ? compareText(catA, catB) : compareText(catB, catA);
  }
}

export class DurationColumn implements GameComparator {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  compare(a: Game, b: Game) {
    // Time
    const valA = this.direction === 'desc' ? a.maxPlayingTime : a.minPlayingTime;
    const valB = this.direction === 'desc' ? b.maxPlayingTime : b.minPlayingTime;

    // Handle null/undefined -> push to bottom
    if (valA == null && valB == null) return 0;
    if (valA == null) return 1; // A goes after B
    if (valB == null) return -1; // B goes after A

    // Compare valid numbers
    return this.direction === 'asc' ? valA - valB : valB - valA;
  }
}

export class PlayersColumn implements GameComparator {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  // Like durations: ascending by minimum players, descending by maximum players
  compare(a: Game, b: Game) {
    const players = (game: Game) =>
      this.direction === 'asc'
        ? (game.minPlayers ?? game.maxPlayers)
        : (game.maxPlayers ?? game.minPlayers);
    const valA = players(a);
    const valB = players(b);

    // Unknown player counts go to the bottom
    if (valA == null && valB == null) return 0;
    if (valA == null) return 1;
    if (valB == null) return -1;

    return this.direction === 'asc' ? valA - valB : valB - valA;
  }
}

export class AvailabilityColumn implements GameComparator {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  compare(a: Game, b: Game) {
    return this.direction === 'asc'
      ? a.availableCopies - b.availableCopies
      : b.availableCopies - a.availableCopies;
  }
}

export class DepositColumn implements GameComparator {
  direction: SortDirection;

  constructor(direction: SortDirection) {
    this.direction = direction;
  }

  compare(a: Game, b: Game) {
    const valA = a.deposit ?? 0;
    const valB = b.deposit ?? 0;

    return this.direction === 'asc' ? valA - valB : valB - valA;
  }
}

export class GameComparatorFactory {
  static create(column: SortColumn, direction: SortDirection): GameComparator {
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
        // Unknown column: keep the original order
        return {
          direction: direction,
          compare: () => 0,
        };
    }
  }
}
