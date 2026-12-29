import type { User } from '@/payload-types';

/** Account roles. The member roles are domain names and stay French (see GLOSSARY.md). */
export const BUREAU: User['role'] = 'bureau';
export const PASSE_PARTOUT: User['role'] = 'passePartout';
/** Signed in, but sees nothing more than an anonymous visitor. */
export const GUEST: User['role'] = 'guest';
