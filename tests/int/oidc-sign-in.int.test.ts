import type { User } from '@/payload-types';
import { REDIRECT_URI, stubCla, type ClaClaims } from '@tests/fixtures/cla';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestPayload, type TestPayload } from './harness';

const LOGIN = '/api/users/oidc/login';
const CALLBACK = '/api/users/oidc/callback';

let t: TestPayload;
let cla: ReturnType<typeof stubCla>;

beforeAll(async () => {
  t = await createTestPayload();
});

beforeEach(() => {
  cla = stubCla();
});

afterAll(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await t.destroy();
});

/** The `name=value` pairs a browser would send back. */
const cookiesOf = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ');

const startSignIn = async () => {
  const response = await t.request(LOGIN);
  return { url: response.headers.get('Location') ?? '', cookie: cookiesOf(response) };
};

const signIn = async (claims: ClaClaims) => {
  const { url, cookie } = await startSignIn();
  return t.request(`${CALLBACK}?${cla.approve(url, claims)}`, { headers: { cookie } });
};

const currentUser = async (response: Response): Promise<User | null> => {
  const me = await t.request('/api/users/me', { headers: { cookie: cookiesOf(response) } });
  return (await me.json()).user;
};

const accounts = async (email: string) =>
  (await t.payload.find({ collection: 'users', where: { email: { equals: email } } })).docs;

const person = (sub: string): ClaClaims => ({
  sub,
  email: `${sub}@centrale.example.com`,
  email_verified: true,
});

describe('starting a CLA sign-in', () => {
  it('sends the visitor to CLA with PKCE and the registered return address', async () => {
    const { url } = await startSignIn();

    const target = new URL(url);
    expect(target.origin + target.pathname).toBe('https://cla.example.com/auth/authorize/');
    expect(Object.fromEntries(target.searchParams)).toMatchObject({
      response_type: 'code',
      client_id: 'cag',
      redirect_uri: REDIRECT_URI,
      scope: 'openid email',
      code_challenge_method: 'S256',
    });
  });

  it('goes back to the login page when CLA is not configured', async () => {
    vi.stubEnv('CLA_OIDC_CLIENT_ID', '');

    const response = await t.request(LOGIN);

    expect(response.headers.get('Location')).toBe('/admin/login?claError=unavailable');
  });
});

describe('first CLA sign-in', () => {
  it('creates a guest account and opens a session on the home page', async () => {
    const response = await signIn(person('alice.martin'));

    expect(response.headers.get('Location')).toBe('/');
    expect(await currentUser(response)).toMatchObject({
      email: 'alice.martin@centrale.example.com',
      claId: 'alice.martin',
      role: 'guest',
    });
    expect(t.outbox).toEqual([]);
  });

  it('links the existing password account with the same address and keeps its role', async () => {
    const bureau = await t.createUser('bureau');

    const response = await signIn({
      sub: 'bob.durand',
      email: bureau.email.toUpperCase(),
      email_verified: true,
    });

    expect(response.headers.get('Location')).toBe('/');
    expect(await currentUser(response)).toMatchObject({ id: bureau.id, role: 'bureau' });
    const { user } = await t.payload.login({
      collection: 'users',
      data: { email: bureau.email, password: 'password' },
    });
    expect(user?.id).toBe(bureau.id);
  });

  it('refuses an address CLA has not verified, even if an account has it', async () => {
    const bureau = await t.createUser('bureau');

    const response = await signIn({
      sub: 'mallory',
      email: bureau.email,
      email_verified: false,
    });

    expect(response.headers.get('Location')).toBe('/admin/login?claError=email');
    expect(await currentUser(response)).toBeNull();
  });

  it('refuses an address already linked to another CLA account', async () => {
    await signIn(person('chloe.petit'));

    const response = await signIn({ ...person('chloe.petit'), sub: 'chloe.petit2' });

    expect(response.headers.get('Location')).toBe('/admin/login?claError=conflict');
    expect(await currentUser(response)).toBeNull();
  });
});

describe('later CLA sign-ins', () => {
  it('reopen the same account, with the role the bureau gave it', async () => {
    await signIn(person('david.roux'));
    const [account] = await accounts('david.roux@centrale.example.com');
    await t.payload.update({
      collection: 'users',
      id: account.id,
      data: { role: 'passePartout' },
    });

    const response = await signIn({ ...person('david.roux'), email: 'new@centrale.example.com' });

    expect(response.headers.get('Location')).toBe('/');
    expect(await currentUser(response)).toMatchObject({ id: account.id, role: 'passePartout' });
  });
});

describe('a tampered or abandoned sign-in', () => {
  it('is refused when the answer does not belong to this browser', async () => {
    const victim = await startSignIn();
    const attacker = await startSignIn();
    const answer = cla.approve(attacker.url, person('eve.attacker'));

    const response = await t.request(`${CALLBACK}?${answer}`, {
      headers: { cookie: victim.cookie },
    });

    expect(response.headers.get('Location')).toBe('/admin/login?claError=failed');
    expect(await accounts('eve.attacker@centrale.example.com')).toEqual([]);
  });

  it('is refused without the cookie set when it started', async () => {
    const { url } = await startSignIn();

    const response = await t.request(`${CALLBACK}?${cla.approve(url, person('no.cookie'))}`);

    expect(response.headers.get('Location')).toBe('/admin/login?claError=failed');
  });

  it('goes back to the login page when the person refuses to share their information', async () => {
    const { url, cookie } = await startSignIn();
    const state = new URL(url).searchParams.get('state');

    const response = await t.request(`${CALLBACK}?error=access_denied&state=${state}`, {
      headers: { cookie },
    });

    expect(response.headers.get('Location')).toBe('/admin/login?claError=failed');
  });
});
