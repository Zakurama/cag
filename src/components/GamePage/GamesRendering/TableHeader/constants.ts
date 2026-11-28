import type { CatalogueColumn } from './types';

/** Catalogue columns, in display order. */
export const COLUMNS: readonly CatalogueColumn[] = [
  { label: 'Noms de jeux', icon: 'book', sortBy: 'name' },
  { label: 'Catégories', icon: 'bookmark', sortBy: 'categories' },
  { label: 'Durées', icon: 'clock', sortBy: 'duration' },
  { label: 'Joueurs', icon: 'group', sortBy: 'players' },
  { label: 'Disponibilités', icon: 'warehouse', sortBy: 'availability' },
  { label: 'Cautions', icon: 'euro', sortBy: 'deposit' },
  { label: 'Règles', icon: 'external-link' },
];
