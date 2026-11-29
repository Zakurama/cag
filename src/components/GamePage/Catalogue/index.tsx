import { getGames } from '@/service/data';
import { connection } from 'next/server';
import GamePageRender from '..';

/**
 * The searchable catalogue. Its data comes from the database, which only exists at runtime,
 * so it renders at request time, from the server's cache.
 */
export default async function Catalogue() {
  await connection();
  const games = await getGames();

  return <GamePageRender games={games} />;
}
