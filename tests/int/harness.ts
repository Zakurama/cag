import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { randomUUID } from 'node:crypto';
import { buildConfig, getPayload, type EmailAdapter, type Payload } from 'payload';
import type { User } from '@/payload-types';
import { createPayloadOptions } from '@/payload.config';

export interface SentEmail {
  to: string;
  subject: string;
  html: string;
}

/** Email boundary: messages are kept in memory instead of going to SMTP. */
function outboxAdapter(outbox: SentEmail[]): EmailAdapter {
  return () => ({
    name: 'test-outbox',
    defaultFromAddress: 'test@example.com',
    defaultFromName: 'Test',
    sendEmail: async (message) => {
      outbox.push({
        to: String(message.to),
        subject: String(message.subject),
        html: String(message.html),
      });
    },
  });
}

export interface TestPayload {
  payload: Payload;
  outbox: SentEmail[];
  createUser: (role: User['role']) => Promise<User>;
  destroy: () => Promise<void>;
}

/**
 * Boots a real Payload instance with the app's collections, hooks and tasks on a private
 * in-memory SQLite database. Jobs never auto-run: tests run them explicitly.
 */
export async function createTestPayload(): Promise<TestPayload> {
  const outbox: SentEmail[] = [];
  const payloadOptions = createPayloadOptions();
  const config = await buildConfig({
    ...payloadOptions,
    secret: 'test-secret',
    db: sqliteAdapter({ client: { url: ':memory:' } }),
    email: outboxAdapter(outbox),
    jobs: { ...payloadOptions.jobs, autoRun: undefined },
    telemetry: false,
  });
  const payload = await getPayload({ config, key: randomUUID() });

  return {
    payload,
    outbox,
    createUser: async (role) =>
      (await payload.create({
        collection: 'users',
        data: { email: `${role}-${randomUUID()}@example.com`, password: 'password', role },
        disableVerificationEmail: true,
      })) as User,
    destroy: async () => {
      await payload.destroy();
    },
  };
}
