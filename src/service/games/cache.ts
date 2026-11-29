import { revalidateTag } from 'next/cache';
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';
import { CATALOGUE_CACHE_TAG } from './constants';

/**
 * Expires the cached catalogue so the next visit to /games reads fresh data. `expire: 0`
 * rather than stale-while-revalidate: after a loan, availability must be right immediately.
 */
export function invalidateCatalogue() {
  try {
    revalidateTag(CATALOGUE_CACHE_TAG, { expire: 0 });
  } catch (error) {
    // Payload running outside the Next.js server (seed script, tests) has no catalogue cache
    // to invalidate. The server's cache expires on its own (see cacheLife in service/data.ts).
    if (!(error instanceof Error && error.message.includes('static generation store missing'))) {
      throw error;
    }
  }
}

export const invalidateCatalogueAfterChange: CollectionAfterChangeHook = ({ doc }) => {
  invalidateCatalogue();
  return doc;
};

export const invalidateCatalogueAfterDelete: CollectionAfterDeleteHook = ({ doc }) => {
  invalidateCatalogue();
  return doc;
};
