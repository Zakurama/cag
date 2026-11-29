import { isBureau } from '@/service/accessControl';
import {
  invalidateCatalogueAfterChange,
  invalidateCatalogueAfterDelete,
} from '@/service/games/cache';
import type { CollectionConfig } from 'payload';

export const GameCategories: CollectionConfig = {
  slug: 'gameCategories',
  admin: {
    useAsTitle: 'name',
  },
  labels: {
    singular: 'Catégorie de jeu',
    plural: 'Catégories de jeux',
  },
  access: {
    read: () => true,
    update: isBureau,
    delete: isBureau,
    create: isBureau,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nom de la catégorie',
      required: true,
    },
  ],
  hooks: {
    afterChange: [invalidateCatalogueAfterChange],
    afterDelete: [invalidateCatalogueAfterDelete],
  },
};
