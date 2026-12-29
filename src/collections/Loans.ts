import { isMember } from '@/service/accessControl';
import { closeLoan, recordCreator, selectableGames, syncReservations } from '@/service/loans/hooks';
import { DATE_FORMAT } from '@/utils/time/constants';
import type { CollectionConfig } from 'payload';

export const Loans: CollectionConfig = {
  slug: 'loans',
  access: {
    read: isMember,
    update: isMember,
    delete: isMember,
    create: isMember,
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
      relationTo: 'games',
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
      name: 'borrowerEmail',
      type: 'email',
      label: "Mail de l'emprunteur (si présent, un rappel sera envoyé)",
    },
    {
      name: 'jobIds',
      type: 'number',
      label: "IDs des jobs d'envoi de mails (interne)",
      // Hidden from the admin UI only (form, list columns, filters, bulk edit): `hidden: true`
      // would also strip it from the documents the hooks receive, and the reminders could no
      // longer be cancelled.
      admin: {
        hidden: true,
        disableListColumn: true,
        disableListFilter: true,
        disableBulkEdit: true,
      },
      hasMany: true,
    },
    {
      name: 'returnDate',
      type: 'date',
      label: 'Date de retour',
      required: true,
      admin: {
        date: {
          displayFormat: DATE_FORMAT,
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
    afterDelete: [closeLoan],
  },
};
