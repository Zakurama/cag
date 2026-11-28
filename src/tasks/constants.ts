import type { Field } from 'payload';

/** Input of both reminder tasks: who to email, the borrower's name and the borrowed games. */
export const REMINDER_INPUT_SCHEMA: Field[] = [
  { type: 'text', name: 'email', required: true },
  { type: 'text', name: 'name', required: true },
  { type: 'text', name: 'gamesName', required: true, hasMany: true },
];
