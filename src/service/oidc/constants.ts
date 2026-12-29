import { SECONDS_PER_MINUTE } from '@/utils/time/constants';

/** Paths of the endpoints, relative to the `users` collection API. */
export const OIDC_LOGIN_PATH = '/oidc/login';
export const OIDC_CALLBACK_PATH = '/oidc/callback';
export const OIDC_LOGIN_URL = `/api/users${OIDC_LOGIN_PATH}`;

/** `email` is the school address; `openid` gives the CLA username (`sub`). */
export const OIDC_SCOPE = 'openid email';

/** Holds what the callback must check, from the redirect to CLA until the return. */
export const SIGN_IN_COOKIE = 'cag-oidc';
export const SIGN_IN_COOKIE_PATH = '/api/users/oidc';
export const SIGN_IN_MAX_AGE_SECONDS = 10 * SECONDS_PER_MINUTE;

export const LOGIN_PAGE = '/admin/login';

/** Query parameter telling the login page why a CLA sign-in did not succeed. */
export const CLA_ERROR_PARAM = 'claError';
export const CLA_ERROR_MESSAGES = {
  unavailable: 'La connexion avec CLA est indisponible pour le moment.',
  failed: "La connexion avec CLA n'a pas abouti. Veuillez réessayer.",
  email: "CLA n'a pas transmis d'adresse mail vérifiée pour votre compte.",
  conflict: 'Votre adresse mail est déjà liée à un autre compte CLA. Contactez le Bureau.',
} as const;
