import type { Payload } from 'payload';
import { isMember } from '@/service/accessControl';

/**
 * Payload opens its document locks (who is editing what) to every account of the admin
 * collection, guests included, and has no option to change it: a guest could read them, or lock
 * a loan against the members. Called from `onInit`, once Payload has added the collection.
 */
export function restrictDocumentLocksToMembers(payload: Payload) {
  const { config } = payload.collections['payload-locked-documents'];
  config.access = {
    ...config.access,
    create: isMember,
    read: isMember,
    update: isMember,
    delete: isMember,
  };
}
