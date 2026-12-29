import { createHash } from 'node:crypto';
import { vi } from 'vitest';

const ISSUER = 'https://cla.example.com/auth';
const CLIENT_ID = 'cag';
export const REDIRECT_URI = 'https://cag.example.com/api/users/oidc/callback';

export interface ClaClaims {
  sub: string;
  email?: string;
  email_verified?: boolean;
}

/** What CLA remembers between the authorization request and the token request. */
interface Grant {
  claims: ClaClaims;
  nonce: string | null;
  challenge: string | null;
}

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');

/**
 * Stands in for the CLA identity provider at the network boundary (`fetch`). Like the real one,
 * it refuses a code whose PKCE verifier doesn't match the challenge.
 */
export function stubCla() {
  const grants = new Map<string, Grant>();

  vi.stubEnv('CLA_OIDC_DISCOVERY_URL', `${ISSUER}/.well-known/openid-configuration`);
  vi.stubEnv('CLA_OIDC_CLIENT_ID', CLIENT_ID);
  vi.stubEnv('CLA_OIDC_CLIENT_SECRET', 'cla-secret');
  vi.stubEnv('CLA_OIDC_REDIRECT_URI', REDIRECT_URI);

  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url === `${ISSUER}/.well-known/openid-configuration`) {
      return Response.json({
        issuer: ISSUER,
        authorization_endpoint: `${ISSUER}/authorize/`,
        token_endpoint: `${ISSUER}/token/`,
        jwks_uri: `${ISSUER}/.well-known/jwks.json`,
        response_types_supported: ['code'],
        subject_types_supported: ['public'],
        id_token_signing_alg_values_supported: ['RS256'],
        code_challenge_methods_supported: ['S256'],
      });
    }
    if (url === `${ISSUER}/token/`) {
      const body = new URLSearchParams(String(init?.body));
      const grant = grants.get(body.get('code') ?? '');
      const challenge = createHash('sha256')
        .update(body.get('code_verifier') ?? '')
        .digest('base64url');
      if (!grant || grant.challenge !== challenge || body.get('redirect_uri') !== REDIRECT_URI) {
        return Response.json({ error: 'invalid_grant' }, { status: 400 });
      }
      const now = Math.floor(Date.now() / 1000);
      const idToken = [
        encode({ alg: 'RS256', typ: 'JWT' }),
        encode({
          iss: ISSUER,
          aud: CLIENT_ID,
          iat: now,
          exp: now + 3600,
          nonce: grant.nonce,
          ...grant.claims,
        }),
        Buffer.from('signature').toString('base64url'),
      ].join('.');
      return Response.json({
        access_token: 'access',
        token_type: 'Bearer',
        expires_in: 3600,
        id_token: idToken,
      });
    }
    throw new Error(`Unexpected request to ${url}`);
  });

  return {
    /** The person signs in on the CLA page: returns the query string CLA sends them back with. */
    approve(authorizationUrl: string, claims: ClaClaims): string {
      const params = new URL(authorizationUrl).searchParams;
      const code = `code-${grants.size + 1}`;
      grants.set(code, {
        claims,
        nonce: params.get('nonce'),
        challenge: params.get('code_challenge'),
      });
      return new URLSearchParams({ code, state: params.get('state') ?? '' }).toString();
    },
  };
}
