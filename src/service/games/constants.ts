import { SECONDS_PER_DAY, SECONDS_PER_WEEK } from '@/utils/time/constants';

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
 * How long the catalogue stays cached. Payload hooks invalidate the server copy on every change
 * (service/games/cache.ts), so `revalidate` and `expire` are only a safety net: daily, so a
 * missed invalidation cannot last more than a day. `stale` is how long a browser reuses its copy
 * on client-side navigation, which no hook can reach: members read availability to decide
 * whether they can borrow a game, so it stays at Next's 30 s minimum.
 */
export const CATALOGUE_CACHE_LIFE = {
  stale: 30,
  revalidate: SECONDS_PER_DAY,
  expire: SECONDS_PER_WEEK,
};
