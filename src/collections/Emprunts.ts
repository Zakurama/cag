import { isUser } from '@/service/accessControl';
import {
  closeBorrow,
  recordCreator,
  selectableGames,
  syncReservations,
} from '@/service/emprunts/hooks';
import type { CollectionConfig } from 'payload';

export const Emprunts: CollectionConfig = {
  slug: 'emprunts',
  access: {
    read: isUser,
    update: isUser,
    delete: isUser,
    create: isUser,
  },
  labels: {
    singular: 'Emprunt',
    plural: 'Emprunts',
  },
  admin: {
    useAsTitle: 'games',
  },
  fields: [
    {
      name: 'games',
      type: 'relationship',
      relationTo: 'jeux',
      required: true,
      hasMany: true,
      label: 'Jeu',
      filterOptions: selectableGames,
    },
    {
      name: 'borrowerName',
      type: 'text',
      label: "Nom de l'emprunteur",
      required: true,
    },
    {
      name: 'borrower',
      type: 'email',
      label: "Mail de l'emprunteur (si présent, un rappel sera envoyé)",
    },
    {
      name: 'jobIds',
      type: 'number',
      label: "IDs des jobs d'envoi de mails (interne)",
      // Hidden from the admin UI only: `hidden: true` would also strip it from the documents
      // the hooks receive, and the reminders could no longer be cancelled.
      admin: { hidden: true },
      hasMany: true,
    },
    {
      name: 'dateRetour',
      type: 'date',
      label: 'Date de retour',
      required: true,
      admin: {
        date: {
          displayFormat: 'dd/MM/yyyy', // Unicode format
        },
      },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      label: 'Créé par',
      admin: {
        position: 'sidebar',
        readOnly: true,
        allowCreate: false,
      },
    },
  ],
  hooks: {
    beforeChange: [recordCreator],
    afterChange: [syncReservations],
    afterDelete: [closeBorrow],
  },
};
