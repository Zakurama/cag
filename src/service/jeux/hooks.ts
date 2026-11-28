import type { Jeux } from '@/payload-types';
import type { CollectionBeforeChangeHook } from 'payload';

/** Marker the admin form sends for a game that has no availability yet. */
const UNSET = -1;

/**
 * Keeps `nbGamesAvailable` in step with the number of copies: a new game starts with every
 * copy available, and adding or removing copies shifts availability by the same amount.
 * Removing copies that are currently borrowed is refused.
 */
export const maintainAvailability: CollectionBeforeChangeHook<Jeux> = ({ data, originalDoc }) => {
  const copiesChanged =
    originalDoc !== undefined &&
    data.nbGames !== undefined &&
    originalDoc.nbGames !== data.nbGames &&
    data.nbGamesAvailable !== UNSET;

  let available = data.nbGamesAvailable ?? UNSET;
  if (copiesChanged) {
    available = originalDoc.nbGamesAvailable + (data.nbGames! - originalDoc.nbGames);
  } else if (available === UNSET) {
    available = data.nbGames ?? UNSET;
  }

  if (available < 0) {
    throw new Error('Le nombre de jeux disponibles ne peut pas être négatif.');
  }
  return { ...data, nbGamesAvailable: available };
};
