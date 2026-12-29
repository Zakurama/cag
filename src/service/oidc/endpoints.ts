import type { Endpoint, PayloadRequest } from 'payload';
import { generateCookie, parseCookies } from 'payload/shared';
import { HOME_PATH } from '@/utils/site/constants';
import { findOrCreateAccount } from './accounts';
import {
  CLA_ERROR_PARAM,
  LOGIN_PAGE,
  OIDC_CALLBACK_PATH,
  OIDC_LOGIN_PATH,
  SIGN_IN_COOKIE,
  SIGN_IN_COOKIE_PATH,
  SIGN_IN_MAX_AGE_SECONDS,
} from './constants';
import { ClaSignInError } from './errors';
import { finishSignIn, getOidcSettings, startSignIn } from './provider';
import { openSession } from './session';
import type { ClaErrorCode, PendingSignIn } from './types';

/** Locations are relative: behind the reverse proxy, the server doesn't know its public origin. */
function redirectTo(location: string, cookies: string[] = []): Response {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' });
  cookies.forEach((cookie) => headers.append('Set-Cookie', cookie));
  return new Response(null, { status: 302, headers });
}

/** `SameSite=Lax`, not `Strict`: the browser must send it when CLA redirects back. */
const signInCookie = (value: string, maxAge: number, redirectUri: string) =>
  generateCookie({
    name: SIGN_IN_COOKIE,
    value,
    // An expiry in the past, as Payload's helper drops a zero Max-Age
    expires: new Date(Date.now() + maxAge * 1000),
    httpOnly: true,
    path: SIGN_IN_COOKIE_PATH,
    returnCookieAsObject: false,
    sameSite: 'Lax',
    secure: redirectUri.startsWith('https:'),
  }) as string;

function readPendingSignIn(headers: Headers): PendingSignIn {
  const [state, nonce, codeVerifier] = (parseCookies(headers).get(SIGN_IN_COOKIE) ?? '').split('.');
  if (!state || !nonce || !codeVerifier) throw new ClaSignInError('failed');
  return { state, nonce, codeVerifier };
}

function refuse(
  req: PayloadRequest,
  error: unknown,
  fallback: ClaErrorCode,
  cookies?: string[],
): Response {
  const code = error instanceof ClaSignInError ? error.code : fallback;
  req.payload.logger.warn({ err: error, msg: `CLA sign-in did not succeed (${code})` });
  return redirectTo(`${LOGIN_PAGE}?${CLA_ERROR_PARAM}=${code}`, cookies);
}

const login: Endpoint = {
  path: OIDC_LOGIN_PATH,
  method: 'get',
  handler: async (req) => {
    try {
      const settings = getOidcSettings();
      if (!settings) throw new ClaSignInError('unavailable');
      const { authorizationUrl, pending } = await startSignIn(settings);
      // The three values are base64url, so a dot separates them safely
      const value = [pending.state, pending.nonce, pending.codeVerifier].join('.');
      return redirectTo(authorizationUrl, [
        signInCookie(value, SIGN_IN_MAX_AGE_SECONDS, settings.redirectUri),
      ]);
    } catch (error) {
      return refuse(req, error, 'unavailable');
    }
  },
};

const callback: Endpoint = {
  path: OIDC_CALLBACK_PATH,
  method: 'get',
  handler: async (req) => {
    const settings = getOidcSettings();
    if (!settings) return refuse(req, new ClaSignInError('unavailable'), 'unavailable');
    const expiredCookie = signInCookie('', -1, settings.redirectUri);
    try {
      const { search } = new URL(req.url ?? '', settings.redirectUri);
      const identity = await finishSignIn(settings, search, readPendingSignIn(req.headers));
      const user = await findOrCreateAccount(identity, req);
      const sessionCookie = await openSession(user, req);
      return redirectTo(HOME_PATH, [sessionCookie, expiredCookie]);
    } catch (error) {
      return refuse(req, error, 'failed', [expiredCookie]);
    }
  },
};

/** Endpoints of the `users` collection for the "Se connecter avec CLA" button. */
export const oidcEndpoints: Endpoint[] = [login, callback];
