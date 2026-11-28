import { aCategory, aGame } from '@tests/fixtures/jeux';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GamePageRender from '.';

const rowOf = (gameName: string) => screen.getByRole('cell', { name: gameName }).closest('tr')!;
const cellsOf = (gameName: string) =>
  within(rowOf(gameName))
    .getAllByRole('cell')
    .map((cell) => cell.textContent);

describe('games catalogue', () => {
  it('shows the details of each game', () => {
    render(
      <GamePageRender
        games={[
          aGame({
            name: 'Catan',
            categorie: [aCategory('Stratégie'), aCategory('Famille')],
            minPlayingTime: 60,
            maxPlayingTime: 120,
            nbMinPlayers: 3,
            nbMaxPlayers: 4,
            nbGamesAvailable: 1,
            deposit: 20,
            ruleUrl: 'https://example.com/catan.pdf',
          }),
        ]}
      />,
    );

    expect(cellsOf('Catan')).toEqual([
      'Catan',
      'Stratégie, Famille',
      '1h-2h',
      '3-4',
      'Disponible',
      '20 €',
      'Voir les règles',
    ]);
  });

  const PLAYERS = 3;
  it.each([
    [{}, '-'],
    [{ nbMinPlayers: 3 }, '3'],
    [{ nbMinPlayers: 2, nbMaxPlayers: 2 }, '2'],
    [{ nbMinPlayers: 2, nbMaxPlayers: 5 }, '2-5'],
    [{ nbMinPlayers: 4, nbMaxPlayers: 100 }, '4+'],
  ])('shows players %o as "%s"', (players, expected) => {
    render(<GamePageRender games={[aGame({ name: 'Jeu', ...players })]} />);

    expect(cellsOf('Jeu')[PLAYERS]).toBe(expected);
  });

  const DURATION = 2;
  it.each([
    [{}, '-'],
    [{ minPlayingTime: 45 }, '45 min'],
    [{ minPlayingTime: 60 }, '1h'],
    [{ minPlayingTime: 90 }, '1h30'],
    [{ minPlayingTime: 30, maxPlayingTime: 45 }, '30-45 min'],
    [{ minPlayingTime: 60, maxPlayingTime: 90 }, '1h-1h30'],
    [{ minPlayingTime: 30, maxPlayingTime: 60 }, '30min-1h'],
    [{ minPlayingTime: 15, maxPlayingTime: 90 }, '15min-1h30'],
  ])('shows duration %o as "%s"', (duration, expected) => {
    render(<GamePageRender games={[aGame({ name: 'Jeu', ...duration })]} />);

    expect(cellsOf('Jeu')[DURATION]).toBe(expected);
  });

  it('marks a game with no copy left as borrowed, and missing details with a dash', () => {
    render(<GamePageRender games={[aGame({ name: 'Uno', nbGamesAvailable: 0 })]} />);

    expect(cellsOf('Uno')).toEqual(['Uno', '', '-', '-', 'Emprunté', '-', '-']);
  });
});
