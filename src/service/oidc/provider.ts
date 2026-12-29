import * as client from 'openid-client';
import { OIDC_SCOPE } from './constants';
import { ClaSignInError } from './errors';
import type { ClaIdentity, OidcSettings, PendingSignIn } from './types';

/** The CLA settings of this deployment, or null when it doesn't offer the CLA sign-in. */
export function getOidcSettings(): OidcSettings | null {
  const discoveryUrl = process.env.CLA_OIDC_DISCOVERY_URL;
  const clientId = process.env.CLA_OIDC_CLIENT_ID;
  const clientSecret = process.env.CLA_OIDC_CLIENT_SECRET;
  const redirectUri = process.env.CLA_OIDC_REDIRECT_URI;
  if (!discoveryUrl || !clientId || !clientSecret || !redirectUri) return null;
  return { discoveryUrl, clientId, clientSecret, redirectUri };
}

let discovery: Promise<client.Configuration> | undefined;

/** Reads the CLA endpoints once per server; a failure is not kept, so the next sign-in retries. */
function discoverProvider(settings: OidcSettings): Promise<client.Configuration> {
  discovery ??= client
    .discovery(new URL(settings.discoveryUrl), settings.clientId, settings.clientSecret)
    .catch((error) => {
      discovery = undefined;
      throw error;
    });
  return discovery;
}

export async function startSignIn(
  settings: OidcSettings,
): Promise<{ authorizationUrl: string; pending: PendingSignIn }> {
  const provider = await discoverProvider(settings);
  const pending: PendingSignIn = {
    state: client.randomState(),
    nonce: client.randomNonce(),
    codeVerifier: client.randomPKCECodeVerifier(),
  };
  const authorizationUrl = client.buildAuthorizationUrl(provider, {
    redirect_uri: settings.redirectUri,
    scope: OIDC_SCOPE,
    state: pending.state,
    nonce: pending.nonce,
    code_challenge: await client.calculatePKCECodeChallenge(pending.codeVerifier),
    code_challenge_method: 'S256',
  });
  return { authorizationUrl: authorizationUrl.href, pending };
}

/** Exchanges the answer of CLA (`search`, the callback's query string) for the identity. */
export async function finishSignIn(
  settings: OidcSettings,
  search: string,
  pending: PendingSignIn,
): Promise<ClaIdentity> {
  const provider = await discoverProvider(settings);
  // Built from the registered address: behind the reverse proxy, the request's own URL is internal
  const callbackUrl = new URL(settings.redirectUri);
  callbackUrl.search = search;

  const tokens = await client.authorizationCodeGrant(provider, callbackUrl, {
    expectedState: pending.state,
    expectedNonce: pending.nonce,
    pkceCodeVerifier: pending.codeVerifier,
    idTokenExpected: true,
  });
  const claims = tokens.claims();
  if (!claims) throw new ClaSignInError('failed');
  // The address decides which existing account is opened: it must be proven
  if (typeof claims.email !== 'string' || claims.email_verified !== true) {
    throw new ClaSignInError('email');
  }
  return { claId: claims.sub, email: claims.email.trim().toLowerCase() };
}
