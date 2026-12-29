import type { CLA_ERROR_MESSAGES } from './constants';

export type ClaErrorCode = keyof typeof CLA_ERROR_MESSAGES;

export interface OidcSettings {
  discoveryUrl: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

/** The person CLA has authenticated. */
export interface ClaIdentity {
  /** CLA username (`prenom.nom`), the stable identifier of the person. */
  claId: string;
  email: string;
}

/** Secrets of one sign-in, kept in the browser's cookie until CLA sends the person back. */
export interface PendingSignIn {
  state: string;
  nonce: string;
  codeVerifier: string;
}
