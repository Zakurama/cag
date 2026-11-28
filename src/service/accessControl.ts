import { Access } from 'payload';
import { BUREAU } from './users/constants';

export const isUser: Access = ({ req: { user } }) => {
  return !!user;
};

export const isBureau: Access = ({ req: { user } }) => {
  return !!user && user.role === BUREAU;
};

export const isBureauOrMe: Access = ({ req: { user }, id }) => {
  return !!user && (user.role === BUREAU || user.id === id);
};

export const isMe: Access = ({ req: { user }, id }) => {
  return !!user && user.id === id;
};

export const isBureauOrNotUser: Access = ({ req: { user } }) => {
  if (!user) return true;
  return user.role === BUREAU;
};
