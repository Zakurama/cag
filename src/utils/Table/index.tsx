import { Game } from '@/payload-types';
import { UNLIMITED_PLAYERS } from '@/service/games/constants';
import { MINUTES_PER_HOUR, ROW_SEPARATOR_COLOR } from './constants';

export const TR: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}> = ({ children, className, style }) => (
  <tr
    className={`${className ?? ''}`}
    style={{ transform: 'scale(1)', ...style }} // Fixes some rendering issues in Safari
  >
    {children}
  </tr>
);

export const TH: React.FC<{
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}> = ({ children, className, ariaLabel }) => (
  <th
    className={`py-2 px-4 text-left whitespace-nowrap ${className ?? ''}`}
    scope='col'
    aria-label={ariaLabel}
  >
    {children}
  </th>
);

export const TD: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <td
    className={`py-2 px-4 border-t-2 ${className ?? ''}`}
    style={{ borderTopColor: ROW_SEPARATOR_COLOR }}
  >
    {children}
  </td>
);

export function getPlayerFormatFromGame(game: Game): string {
  if (!game.minPlayers) return '-';
  else if (!game.maxPlayers) return `${game.minPlayers}`;
  else if (game.maxPlayers >= UNLIMITED_PLAYERS) return `${game.minPlayers}+`;
  else if (game.minPlayers === game.maxPlayers)
    return `${game.minPlayers}`;
  else return `${game.minPlayers}-${game.maxPlayers}`;
}

export function getHourMinFromMinutes(totalMinutes: number): {
  hours: number;
  minutes: number;
} {
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;
  return { hours, minutes };
}

export function getGameTimeFormatFromGame(game: Game): string {
  if (!game.minPlayingTime) return '-';
  const { hours: minHours, minutes: minMinutes } = getHourMinFromMinutes(
    game.minPlayingTime
  );
  if (!game.maxPlayingTime) {
    if (minHours === 0) {
      return `${minMinutes} min`;
    }
    return `${minHours}h${minMinutes === 0 ? '' : minMinutes}`;
  }

  const { hours: maxHours, minutes: maxMinutes } = getHourMinFromMinutes(
    game.maxPlayingTime
  );
  if (minHours === 0 && maxHours === 0)
    return `${minMinutes}-${maxMinutes} min`;
  else if (minHours === 0) {
    return `${minMinutes}min-${maxHours}h${maxMinutes === 0 ? '' : maxMinutes}`;
  }

  return `${minHours}h${minMinutes === 0 ? '' : minMinutes}-${maxHours}h${maxMinutes === 0 ? '' : maxMinutes}`;
}
