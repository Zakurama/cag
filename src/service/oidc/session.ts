import { getFieldsToSign, jwtSign, type PayloadRequest } from 'payload';
import { addSessionToUser, generatePayloadCookie } from 'payload/shared';
import type { User } from '@/payload-types';

/**
 * Opens the same session as the password form and returns its cookie, so that everything after
 * the sign-in (access control, session length, sign-out) works the same for both methods.
 */
export async function openSession(user: User, req: PayloadRequest): Promise<string> {
  const { payload } = req;
  const collectionConfig = payload.collections.users.config;
  const { sid } = await addSessionToUser({
    collectionConfig,
    payload,
    req,
    user: { ...user, collection: 'users' },
  });
  const { token } = await jwtSign({
    fieldsToSign: getFieldsToSign({
      collectionConfig,
      email: user.email,
      sid,
      user: { ...user, collection: 'users' },
    }),
    secret: payload.secret,
    tokenExpiration: collectionConfig.auth.tokenExpiration,
  });
  return generatePayloadCookie({
    collectionAuthConfig: collectionConfig.auth,
    cookiePrefix: payload.config.cookiePrefix,
    token,
  }) as string;
}
