import type { User } from '@/payload-types';

/** Member roles. The values are domain names and stay French (see GLOSSARY.md). */
export const BUREAU: User['role'] = 'bureau';
export const PASSE_PARTOUT: User['role'] = 'passePartout';
