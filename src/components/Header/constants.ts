import type { NavLink } from './types';

export const HOME_LINK: NavLink = { href: '/', label: 'Accueil' };
export const GAMES_LINK: NavLink = { href: '/games', label: 'Jeux' };
/** Only shown to signed-in members. */
export const ADMIN_LINK: NavLink = { href: '/admin', label: 'Admin' };

/** Payload endpoint returning the signed-in member, or `{ user: null }`. */
export const CURRENT_USER_ENDPOINT = '/api/users/me';
