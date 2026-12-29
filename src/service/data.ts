import type { Game } from '@/payload-types';
import config from '@/payload.config';
import { CATALOGUE_CACHE_LIFE, CATALOGUE_CACHE_TAG } from '@/service/games/constants';
import { NameColumn } from '@/utils/Table/Sort';
import { cacheLife, cacheTag } from 'next/cache';
import { getPayload } from 'payload';

/**
 * The catalogue, sorted by name. Cached on the server and tagged so Payload hooks can
 * invalidate it when games, categories or availability change.
 *
 * Read as an anonymous visitor (`overrideAccess: false`, no user): the page sends these games to
 * every browser, so fields reserved to members must never get in.
 */
export async function getGames(): Promise<Game[]> {
  'use cache';
  cacheTag(CATALOGUE_CACHE_TAG);
  cacheLife(CATALOGUE_CACHE_LIFE);

  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'games',
    pagination: false,
    overrideAccess: false,
  });
  // Not sorted by the database: SQLite compares bytes, which puts « Échecs » after « Zombicide »
  const byName = new NameColumn('asc');
  return docs.sort((a, b) => byName.compare(a, b));
}
