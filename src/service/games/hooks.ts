import type { Game } from '@/payload-types';
import type { CollectionBeforeChangeHook } from 'payload';

/** Marker the admin form sends for a game that has no availability yet. */
const UNSET = -1;

/**
 * Keeps `availableCopies` in step with the number of copies: a new game starts with every
 * copy available, and adding or removing copies shifts availability by the same amount.
 * Removing copies that are currently borrowed is refused.
 */
export const maintainAvailability: CollectionBeforeChangeHook<Game> = ({ data, originalDoc }) => {
  const copiesChanged =
    originalDoc !== undefined &&
    data.copies !== undefined &&
    originalDoc.copies !== data.copies &&
    data.availableCopies !== UNSET;

  let available = data.availableCopies ?? UNSET;
  if (copiesChanged) {
    available = originalDoc.availableCopies + (data.copies! - originalDoc.copies);
  } else if (available === UNSET) {
    available = data.copies ?? UNSET;
  }

  if (available < 0) {
    throw new Error('Le nombre de jeux disponibles ne peut pas être négatif.');
  }
  return { ...data, availableCopies: available };
};
