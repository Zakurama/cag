import { aCategory, aGame } from '@tests/fixtures/games';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import GamePageRender from '.';

const listedGames = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0].textContent);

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
            categories: [aCategory('Stratégie'), aCategory('Famille')],
            minPlayingTime: 60,
            maxPlayingTime: 120,
            minPlayers: 3,
            maxPlayers: 4,
            availableCopies: 1,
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
    [{ minPlayers: 3 }, '3'],
    [{ minPlayers: 2, maxPlayers: 2 }, '2'],
    [{ minPlayers: 2, maxPlayers: 5 }, '2-5'],
    [{ minPlayers: 4, maxPlayers: 100 }, '4+'],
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
    render(<GamePageRender games={[aGame({ name: 'Uno', availableCopies: 0 })]} />);

    expect(cellsOf('Uno')).toEqual(['Uno', '', '-', '-', 'Emprunté', '-', '-']);
  });
});

describe('searching the catalogue', () => {
  const games = [aGame({ name: 'Catan' }), aGame({ name: 'Codenames' }), aGame({ name: 'Dixit' })];

  it('keeps only the games whose name matches, ignoring case', async () => {
    render(<GamePageRender games={games} />);

    await userEvent.type(screen.getByRole('textbox', { name: 'Recherche de jeu' }), 'cO');

    expect(listedGames()).toEqual(['Codenames']);
  });
});

describe('sorting the catalogue', () => {
  const sortBy = (column: string, order: 'croissant' | 'décroissant') =>
    userEvent.click(screen.getByRole('button', { name: `Trier les ${column} par ordre ${order}` }));

  it.each([
    ['Noms de jeux', 'croissant', ['Azul', 'Bang', 'Carcassonne']],
    ['Noms de jeux', 'décroissant', ['Carcassonne', 'Bang', 'Azul']],
    ['Durées', 'croissant', ['Bang', 'Azul', 'Carcassonne']],
    ['Durées', 'décroissant', ['Azul', 'Bang', 'Carcassonne']],
    ['Disponibilités', 'croissant', ['Carcassonne', 'Azul', 'Bang']],
    ['Disponibilités', 'décroissant', ['Bang', 'Azul', 'Carcassonne']],
    ['Cautions', 'croissant', ['Carcassonne', 'Bang', 'Azul']],
    ['Cautions', 'décroissant', ['Azul', 'Bang', 'Carcassonne']],
  ] as const)('sorts by %s in %s order', async (column, order, expected) => {
    render(
      <GamePageRender
        games={[
          // Azul: 30-120 min, 2 copies free, 30 €
          aGame({
            name: 'Azul',
            minPlayingTime: 30,
            maxPlayingTime: 120,
            availableCopies: 2,
            deposit: 30,
          }),
          // Carcassonne: no duration, borrowed, no deposit
          aGame({ name: 'Carcassonne', availableCopies: 0 }),
          // Bang: 20-40 min, 3 copies free, 10 €
          aGame({
            name: 'Bang',
            minPlayingTime: 20,
            maxPlayingTime: 40,
            availableCopies: 3,
            deposit: 10,
          }),
        ]}
      />,
    );

    await sortBy(column, order);

    expect(listedGames()).toEqual(expected);
  });

  it('goes back to the original order when the active sort is clicked again', async () => {
    render(
      <GamePageRender
        games={[aGame({ name: 'Bang' }), aGame({ name: 'Azul' }), aGame({ name: 'Catan' })]}
      />,
    );

    await sortBy('Noms de jeux', 'croissant');
    await sortBy('Noms de jeux', 'croissant');

    expect(listedGames()).toEqual(['Bang', 'Azul', 'Catan']);
  });

  it.each([
    ['Catégories', 'croissant', ['Azul', 'Bang', 'Carcassonne']],
    ['Catégories', 'décroissant', ['Carcassonne', 'Bang', 'Azul']],
    ['Joueurs', 'croissant', ['Azul', 'Bang', 'Carcassonne']],
    ['Joueurs', 'décroissant', ['Bang', 'Azul', 'Carcassonne']],
  ] as const)('sorts by %s in %s order', async (column, order, expected) => {
    render(
      <GamePageRender
        games={[
          // Bang: Ambiance, 4-7 players
          aGame({
            name: 'Bang',
            categories: [aCategory('Ambiance')],
            minPlayers: 4,
            maxPlayers: 7,
          }),
          // Carcassonne: Placement, players unknown
          aGame({ name: 'Carcassonne', categories: [aCategory('Placement')] }),
          // Azul: Abstrait, 2-4 players
          aGame({
            name: 'Azul',
            categories: [aCategory('Abstrait')],
            minPlayers: 2,
            maxPlayers: 4,
          }),
        ]}
      />,
    );

    await sortBy(column, order);

    expect(listedGames()).toEqual(expected);
  });
});

describe('catalogue layout', () => {
  // jsdom has no layout engine: the browser check is in the PR. This pins the mechanism that
  // stops the headings from moving while the catalogue loads or when a search filters rows.
  const columnWidths = (container: HTMLElement) =>
    [...container.querySelectorAll('table > colgroup > col')].map((col) => col.className);

  it('sizes the columns independently of the listed games', () => {
    const empty = render(<GamePageRender games={[]} />);
    const emptyWidths = columnWidths(empty.container);
    empty.unmount();
    const full = render(
      <GamePageRender games={[aGame({ name: 'Un jeu au nom vraiment très long à afficher' })]} />,
    );

    expect(full.container.querySelector('table')).toHaveClass('table-fixed');
    expect(emptyWidths).toHaveLength(7);
    expect(columnWidths(full.container)).toEqual(emptyWidths);
  });
});
