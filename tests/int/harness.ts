import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { randomUUID } from 'node:crypto';
import { buildConfig, getPayload, handleEndpoints, type EmailAdapter, type Payload } from 'payload';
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
  /** Sends a request to the REST API, as a browser would. `path` starts with `/api`. */
  request: (path: string, init?: RequestInit) => Promise<Response>;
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
  const key = randomUUID();
  const payload = await getPayload({ config, key });

  return {
    payload,
    outbox,
    createUser: async (role) =>
      (await payload.create({
        collection: 'users',
        data: {
          email: `${role}-${randomUUID()}@example.com`,
          password: 'password',
          role,
          _verified: true,
        },
        disableVerificationEmail: true,
      })) as User,
    request: (path, init) =>
      handleEndpoints({
        config,
        payloadInstanceCacheKey: key,
        request: new Request(`http://localhost:3000${path}`, init),
      }),
    destroy: async () => {
      await payload.destroy();
    },
  };
}
