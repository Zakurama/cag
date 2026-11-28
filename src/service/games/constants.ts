/** A maximum number of players at or above this means "no limit" (shown as "4+"). */
export const UNLIMITED_PLAYERS = 100;

/** Copies a new game starts with, and the fewest a game can have. */
export const DEFAULT_COPIES = 1;
export const MIN_COPIES = 1;

/**
 * Value the admin form sends for `availableCopies` before the game exists: the
 * maintainAvailability hook replaces it with the number of copies.
 */
export const AVAILABILITY_NOT_SET = -1;
