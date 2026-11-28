import type { Emprunt, Jeux } from '@/payload-types';
import type { PayloadRequest } from 'payload';

/** Loads the games of a borrow, whether its relationship is populated or only holds ids. */
export async function gamesOf(emprunt: Pick<Emprunt, 'games'>, req: PayloadRequest): Promise<Jeux[]> {
  const games: Jeux[] = [];
  for (const game of emprunt.games) {
    games.push(
      typeof game === 'number'
        ? await req.payload.findByID({ collection: 'jeux', id: game, req })
        : game,
    );
  }
  return games;
}

/** Throws when one of the games has no free copy left. */
export function assertAvailable(games: Jeux[]): void {
  const unavailable = games.find((game) => game.nbGamesAvailable <= 0);
  if (unavailable) {
    throw new Error(`Le jeu ${unavailable.name} est déjà emprunté.`);
  }
}

const shiftAvailability = async (games: Jeux[], delta: 1 | -1, req: PayloadRequest) => {
  for (const game of games) {
    await req.payload.update({
      collection: 'jeux',
      id: game.id,
      data: { nbGamesAvailable: game.nbGamesAvailable + delta },
      req,
    });
  }
};

/** Takes one copy of each game. Writes join the request's transaction. */
export const reserveGames = (games: Jeux[], req: PayloadRequest) =>
  shiftAvailability(games, -1, req);

/** Gives one copy of each game back. Writes join the request's transaction. */
export const releaseGames = (games: Jeux[], req: PayloadRequest) =>
  shiftAvailability(games, 1, req);
