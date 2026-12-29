import type { ClaErrorCode } from './types';

/** A CLA sign-in refused for a reason the login page explains. */
export class ClaSignInError extends Error {
  constructor(readonly code: ClaErrorCode) {
    super(`CLA sign-in refused: ${code}`);
    this.name = 'ClaSignInError';
  }
}
