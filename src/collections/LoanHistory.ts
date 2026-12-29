import { isBureau, isMember } from '@/service/accessControl';
import { CollectionConfig } from 'payload';
import { Loans } from './Loans';

// Remove filterOptions from fields
const fieldsWithoutFilterOptions = Loans.fields.map((field) => {
  const f = { ...field };
  if ('filterOptions' in f) delete f.filterOptions;
  return f;
});

export const LoanHistory: CollectionConfig = {
  slug: 'loanHistory',
  access: {
    read: isMember,
    update: () => false,
    delete: isBureau,
    create: () => false,
  },
  labels: {
    singular: "Historique d'emprunt",
    plural: "Historique d'emprunts",
  },
  fields: fieldsWithoutFilterOptions,
};
