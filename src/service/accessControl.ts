import type { Access, PayloadRequest } from 'payload';
import { BUREAU, PASSE_PARTOUT } from './users/constants';

/** Bureau or Passe-partout. Being signed in is not enough: guests are signed in too. */
export const isMember = ({ req: { user } }: { req: PayloadRequest }): boolean => {
  return !!user && (user.role === BUREAU || user.role === PASSE_PARTOUT);
};

export const isBureau: Access = ({ req: { user } }) => {
  return !!user && user.role === BUREAU;
};

export const isBureauOrMe: Access = ({ req: { user }, id }) => {
  return !!user && (user.role === BUREAU || user.id === id);
};
