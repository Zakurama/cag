import { isBureau, isBureauOrMe, isMember } from '@/service/accessControl';
import { oidcEndpoints } from '@/service/oidc/endpoints';
import { BUREAU, GUEST, PASSE_PARTOUT } from '@/service/users/constants';
import {
  MILLISECONDS_PER_SECOND,
  SECONDS_PER_HOUR,
  SECONDS_PER_MINUTE,
} from '@/utils/time/constants';
import type { CollectionConfig } from 'payload';

const SESSION_DURATION_SECONDS = 12 * SECONDS_PER_HOUR;
const MAX_LOGIN_ATTEMPTS_BEFORE_LOCKOUT = 5;
const LOCKOUT_DURATION_MILLISECONDS = 10 * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  labels: {
    singular: 'Utilisateur',
    plural: 'Utilisateurs',
  },
  auth: {
    tokenExpiration: SESSION_DURATION_SECONDS,
    verify: true,
    maxLoginAttempts: MAX_LOGIN_ATTEMPTS_BEFORE_LOCKOUT,
    lockTime: LOCKOUT_DURATION_MILLISECONDS,
  },
  endpoints: oidcEndpoints,
  access: {
    admin: isMember,
    unlock: isMember,
    read: isBureauOrMe,
    update: isBureau,
    delete: isBureau,
    create: isBureau,
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Bureau', value: BUREAU },
        { label: 'Passe-partout', value: PASSE_PARTOUT },
        { label: 'Invité', value: GUEST },
      ],
      defaultValue: PASSE_PARTOUT,
      required: true,
      saveToJWT: true,
    },
    {
      name: 'claId',
      type: 'text',
      label: 'Identifiant CLA',
      unique: true,
      // Set by the CLA sign-in only: it decides whose account a person opens
      access: {
        create: () => false,
        update: () => false,
      },
      admin: {
        position: 'sidebar',
        description: 'Rempli à la première connexion avec CLA.',
      },
    },
  ],
};
