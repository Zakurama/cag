import { randomBytes } from 'node:crypto';
import type { PayloadRequest } from 'payload';
import type { User } from '@/payload-types';
import { GUEST } from '@/service/users/constants';
import { ClaSignInError } from './errors';
import type { ClaIdentity } from './types';

const UNUSED_PASSWORD_BYTES = 32;

/**
 * The account of a person authenticated by CLA: the one already linked to them, else the
 * password account with their address (linked from now on, role kept), else a new guest account.
 */
export async function findOrCreateAccount(
  { claId, email }: ClaIdentity,
  req: PayloadRequest,
): Promise<User> {
  const { payload } = req;
  const findOne = async (field: 'claId' | 'email', value: string) => {
    const { docs } = await payload.find({
      collection: 'users',
      where: { [field]: { equals: value } },
      limit: 1,
      depth: 0,
      req,
    });
    return docs[0];
  };

  const linked = await findOne('claId', claId);
  if (linked) return linked;

  const sameAddress = await findOne('email', email);
  if (sameAddress?.claId) throw new ClaSignInError('conflict');
  if (sameAddress) {
    return payload.update({
      collection: 'users',
      id: sameAddress.id,
      // CLA has verified the address, which is what Payload's verification email is for
      data: { claId, _verified: true },
      depth: 0,
      req,
    });
  }

  return payload.create({
    collection: 'users',
    data: {
      claId,
      email,
      role: GUEST,
      // Payload requires a password; nobody knows this one
      password: randomBytes(UNUSED_PASSWORD_BYTES).toString('base64url'),
      _verified: true,
    },
    disableVerificationEmail: true,
    depth: 0,
    req,
  });
}
