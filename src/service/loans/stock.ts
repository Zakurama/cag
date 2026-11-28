import type { Loan, Game } from '@/payload-types';
import type { PayloadRequest } from 'payload';

/** Loads the games of a loan, whether its relationship is populated or only holds ids. */
export async function gamesOf(loan: Pick<Loan, 'games'>, req: PayloadRequest): Promise<Game[]> {
  const games: Game[] = [];
  for (const game of loan.games) {
    games.push(
      typeof game === 'number'
        ? await req.payload.findByID({ collection: 'games', id: game, req })
        : game,
    );
  }
  return games;
}

/** Throws when one of the games has no free copy left. */
export function assertAvailable(games: Game[]): void {
  const unavailable = games.find((game) => game.availableCopies <= 0);
  if (unavailable) {
    throw new Error(`Le jeu ${unavailable.name} est déjà emprunté.`);
  }
}

const shiftAvailability = async (games: Game[], delta: 1 | -1, req: PayloadRequest) => {
  for (const game of games) {
    await req.payload.update({
      collection: 'games',
      id: game.id,
      data: { availableCopies: game.availableCopies + delta },
      req,
    });
  }
};

/** Takes one copy of each game. Writes join the request's transaction. */
export const reserveGames = (games: Game[], req: PayloadRequest) =>
  shiftAvailability(games, -1, req);

/** Gives one copy of each game back. Writes join the request's transaction. */
export const releaseGames = (games: Game[], req: PayloadRequest) =>
  shiftAvailability(games, 1, req);
