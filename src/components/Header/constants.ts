import type { NavLink } from './types';

export const HOME_LINK: NavLink = { href: '/', label: 'Accueil' };
export const GAMES_LINK: NavLink = { href: '/games', label: 'Jeux' };
/** Only shown to members (Bureau and Passe-partout). */
export const ADMIN_LINK: NavLink = { href: '/admin', label: 'Admin' };
/** Shown to visitors: the page offers both the CLA sign-in and the password form. */
export const SIGN_IN_LINK: NavLink = { href: '/admin/login', label: 'Connexion' };
/** Shown to guests, who can't open the admin panel to sign out. */
export const SIGN_OUT_LINK: NavLink = { href: '/admin/logout', label: 'Déconnexion' };

/** Payload endpoint returning the signed-in user, or `{ user: null }`. */
export const CURRENT_USER_ENDPOINT = '/api/users/me';
