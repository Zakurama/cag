import type { Loan } from '@/payload-types';
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeChangeHook,
  FilterOptionsProps,
  Where,
} from 'payload';
import { cancelReminders, recorderEmail, remindersOutdated, scheduleReminders } from './reminders';
import { assertAvailable, gamesOf, releaseGames, reserveGames } from './stock';

/** Records which member created the loan. */
export const recordCreator: CollectionBeforeChangeHook<Loan> = ({ req, data, operation }) => {
  if (operation !== 'create') return data;
  if (!req.user) {
    throw new Error('User not authenticated');
  }
  return { ...data, createdBy: req.user.id };
};

/**
 * A game can be picked when a copy is free, or when this loan already holds it
 * (otherwise a loan could never be edited once it took the last copy).
 */
export const selectableGames = async ({ id, req }: FilterOptionsProps<Loan>): Promise<Where> => {
  const available = { availableCopies: { greater_than: 0 } };
  if (!id) return available;

  const current = await req.payload.findByID({ collection: 'loans', id, depth: 0, req });
  return { or: [available, { id: { in: current.games } }] };
};

/**
 * New loan: reserve its games and queue its reminders. Edit: move the reservations, and queue
 * the reminders again when what they say or when they are due changed.
 */
export const syncReservations: CollectionAfterChangeHook<Loan> = async ({
  req,
  doc,
  previousDoc,
  operation,
}) => {
  if (operation === 'create') {
    const games = await gamesOf(doc, req);
    assertAvailable(games);
    await reserveGames(games, req);

    const jobIds = await scheduleReminders(doc, games, req.user?.email, req);
    if (jobIds.length > 0) {
      await req.payload.update({ collection: 'loans', id: doc.id, data: { jobIds }, req });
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

  if (remindersOutdated(previousDoc, doc)) {
    await cancelReminders(doc.jobIds, req);
    const jobIds = await scheduleReminders(doc, currentGames, await recorderEmail(doc, req), req);
    // Changes only jobIds, so this nested update doesn't reschedule again
    await req.payload.update({ collection: 'loans', id: doc.id, data: { jobIds }, req });
  }
  return doc;
};

/** Returned loan: archive it, cancel its reminders and give its games back. */
export const closeLoan: CollectionAfterDeleteHook<Loan> = async ({ req, doc }) => {
  const games = await gamesOf(doc, req);

  await req.payload.create({ collection: 'loanHistory', data: doc, req });
  await cancelReminders(doc.jobIds, req);
  await releaseGames(games, req);
  return doc;
};
