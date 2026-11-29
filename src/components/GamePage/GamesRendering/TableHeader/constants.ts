import type { CatalogueColumn } from './types';

/** Catalogue columns, in display order. */
export const COLUMNS: readonly CatalogueColumn[] = [
  { label: 'Noms de jeux', icon: 'book', sortBy: 'name' },
  { label: 'Catégories', icon: 'bookmark', sortBy: 'categories', widthClass: 'w-48' },
  { label: 'Durées', icon: 'clock', sortBy: 'duration', widthClass: 'w-30' },
  { label: 'Joueurs', icon: 'group', sortBy: 'players', widthClass: 'w-24' },
  { label: 'Disponibilités', icon: 'warehouse', sortBy: 'availability', widthClass: 'w-28' },
  { label: 'Cautions', icon: 'euro', sortBy: 'deposit', widthClass: 'w-24' },
  { label: 'Règles', icon: 'external-link', widthClass: 'w-26' },
];
