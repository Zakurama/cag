import { isBureau } from '@/service/accessControl';
import { maintainAvailability } from '@/service/jeux/hooks';
import type { CollectionConfig } from 'payload';

export const Jeux: CollectionConfig = {
  slug: 'jeux',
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
      name: 'categorie',
      type: 'relationship',
      relationTo: 'categoriesJeux',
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
      name: 'aquisitionDate',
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
          name: 'nbMinPlayers',
          type: 'number',
          label: 'Nombre minimum de joueurs',
          required: false,
        },
        {
          name: 'nbMaxPlayers',
          type: 'number',
          label: 'Nombre maximum de joueurs (si infini mettre plus de 100)',
          required: false,
        },
      ],
    },
    {
      name: 'nbGames',
      type: 'number',
      label: "Nombre d'exemplaires",
      defaultValue: 1,
      required: true,
      min: 1,
    },
    {
      name: 'nbGamesAvailable',
      type: 'number',
      required: true,
      label: 'Nombre de jeux disponibles actuellement',
      defaultValue: -1, // Set by the maintainAvailability hook
      access: {
        update: () => false,
        create: () => false,
      },
    },
  ],
  hooks: {
    beforeChange: [maintainAvailability],
  },
};
