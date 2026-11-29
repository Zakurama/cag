import { SECONDS_PER_DAY, SECONDS_PER_HOUR } from '@/utils/time/constants';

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

/** Cache tag of the catalogue data shown on /games (see service/data.ts). */
export const CATALOGUE_CACHE_TAG = 'catalogue';

/**
 * How long the catalogue stays cached. Changes made through Payload invalidate it at once
 * (service/games/cache.ts); this is the safety net for changes made outside the Next.js
 * server, such as the seed script. `stale` is how long a browser reuses it on client-side
 * navigation (30 s is Next's minimum).
 */
export const CATALOGUE_CACHE_LIFE = {
  stale: 30,
  revalidate: SECONDS_PER_HOUR,
  expire: SECONDS_PER_DAY,
};
