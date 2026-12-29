import { isBureau, isMember } from '@/service/accessControl';
import {
  AVAILABILITY_NOT_SET,
  DEFAULT_COPIES,
  MIN_COPIES,
  UNLIMITED_PLAYERS,
} from '@/service/games/constants';
import {
  invalidateCatalogueAfterChange,
  invalidateCatalogueAfterDelete,
} from '@/service/games/cache';
import { maintainAvailability } from '@/service/games/hooks';
import type { CollectionConfig } from 'payload';

export const Games: CollectionConfig = {
  slug: 'games',
  admin: {
    useAsTitle: 'name',
  },
  access: {
    read: () => true,
    update: isBureau,
    delete: isBureau,
    create: isBureau,
  },
  labels: {
    singular: 'Jeu',
    plural: 'Jeux',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nom du jeu',
      required: true,
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'gameCategories',
      required: true,
      label: 'Catégorie',
      hasMany: true,
    },
    {
      name: 'ruleUrl',
      type: 'text',
      label: 'URL des règles',
    },
    {
      name: 'deposit',
      type: 'number',
      label: 'Caution (en euros)',
      min: 0,
    },
    {
      name: 'acquisitionDate',
      type: 'date',
      label: "Date d'acquisition",
    },
    {
      type: 'row',
      fields: [
        {
          name: 'minPlayingTime',
          type: 'number',
          label: 'Temps de jeu minimal (en minutes)',
          required: false,
        },
        {
          name: 'maxPlayingTime',
          type: 'number',
          label: 'Temps de jeu maximal (en minutes)',
          required: false,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'minPlayers',
          type: 'number',
          label: 'Nombre minimum de joueurs',
          required: false,
        },
        {
          name: 'maxPlayers',
          type: 'number',
          label: `Nombre maximum de joueurs (si infini, mettre ${UNLIMITED_PLAYERS} ou plus)`,
          required: false,
        },
      ],
    },
    {
      name: 'copies',
      type: 'number',
      label: "Nombre d'exemplaires",
      defaultValue: DEFAULT_COPIES,
      required: true,
      min: MIN_COPIES,
    },
    {
      name: 'availableCopies',
      type: 'number',
      required: true,
      label: 'Nombre de jeux disponibles actuellement',
      defaultValue: AVAILABILITY_NOT_SET,
      access: {
        update: () => false,
        create: () => false,
      },
    },
    {
      name: 'storageLocation',
      type: 'text',
      label: 'Emplacement',
      access: { read: isMember },
      admin: { description: 'Étagère ou armoire. Visible par les membres seulement.' },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Remarques',
      access: { read: isMember },
      admin: { description: 'État, pièces manquantes… Visible par les membres seulement.' },
    },
  ],
  hooks: {
    beforeChange: [maintainAvailability],
    afterChange: [invalidateCatalogueAfterChange],
    afterDelete: [invalidateCatalogueAfterDelete],
  },
};
