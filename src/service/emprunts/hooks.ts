import type { Emprunt } from '@/payload-types';
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeChangeHook,
  FilterOptionsProps,
  Where,
} from 'payload';
import { cancelReminders, scheduleReminders } from './reminders';
import { assertAvailable, gamesOf, releaseGames, reserveGames } from './stock';

/** Records which member created the borrow. */
export const recordCreator: CollectionBeforeChangeHook<Emprunt> = ({ req, data, operation }) => {
  if (operation !== 'create') return data;
  if (!req.user) {
    throw new Error('User not authenticated');
  }
  return { ...data, createdBy: req.user.id };
};

/**
 * A game can be picked when a copy is free, or when this borrow already holds it
 * (otherwise a borrow could never be edited once it took the last copy).
 */
export const selectableGames = async ({ id, req }: FilterOptionsProps<Emprunt>): Promise<Where> => {
  const available = { nbGamesAvailable: { greater_than: 0 } };
  if (!id) return available;

  const current = await req.payload.findByID({ collection: 'emprunts', id, depth: 0, req });
  return { or: [available, { id: { in: current.games } }] };
};

/** New borrow: reserve its games and queue its reminders. Edit: move the reservations. */
export const syncReservations: CollectionAfterChangeHook<Emprunt> = async ({
  req,
  doc,
  previousDoc,
  operation,
}) => {
  if (operation === 'create') {
    const games = await gamesOf(doc, req);
    assertAvailable(games);
    await reserveGames(games, req);

    const jobIds = await scheduleReminders(doc, games, req);
    if (jobIds.length > 0) {
      await req.payload.update({ collection: 'emprunts', id: doc.id, data: { jobIds }, req });
    }
    return doc;
  }

  const previousGames = await gamesOf(previousDoc, req);
  const currentGames = await gamesOf(doc, req);
  const added = currentGames.filter((game) => !previousGames.some((p) => p.id === game.id));
  const removed = previousGames.filter((game) => !currentGames.some((c) => c.id === game.id));

  assertAvailable(added);
  await reserveGames(added, req);
  await releaseGames(removed, req);
  return doc;
};

/** Returned borrow: archive it, cancel its reminders and give its games back. */
export const closeBorrow: CollectionAfterDeleteHook<Emprunt> = async ({ req, doc }) => {
  const games = await gamesOf(doc, req);

  await req.payload.create({ collection: 'historiqueEmprunt', data: doc, req });
  await cancelReminders(doc.jobIds, req);
  await releaseGames(games, req);
  return doc;
};
