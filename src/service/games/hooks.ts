import type { Game } from '@/payload-types';
import type { CollectionBeforeChangeHook } from 'payload';
import { AVAILABILITY_NOT_SET } from './constants';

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
    data.availableCopies !== AVAILABILITY_NOT_SET;

  let available = data.availableCopies ?? AVAILABILITY_NOT_SET;
  if (copiesChanged) {
    available = originalDoc.availableCopies + (data.copies! - originalDoc.copies);
  } else if (available === AVAILABILITY_NOT_SET) {
    available = data.copies ?? AVAILABILITY_NOT_SET;
  }

  if (available < 0) {
    throw new Error('Le nombre de jeux disponibles ne peut pas être négatif.');
  }
  return { ...data, availableCopies: available };
};
