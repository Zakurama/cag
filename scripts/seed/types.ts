export interface SeedGame {
  name: string;
  /** Names of seed categories; a game needs at least one. */
  categories: string[];
  minPlayingTime?: number;
  maxPlayingTime?: number;
  minPlayers?: number;
  maxPlayers?: number;
  copies?: number;
  deposit?: number;
  ruleUrl?: string;
  /** Why this game is in the seed: the edge case it shows. */
  shows: string;
}

export interface SeedLoan {
  borrowerName: string;
  borrowerEmail?: string;
  /** Names of seed games. */
  games: string[];
  /** Return date relative to today, in days (negative: overdue). */
  returnInDays: number;
  /** Returned loans end up in the loan history. */
  returned?: boolean;
}

export interface SeedReport {
  categories: number;
  games: number;
  openLoans: number;
  returnedLoans: number;
  skipped: boolean;
}
