import type { Jeux, User } from '@/payload-types';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createTestPayload, type TestPayload } from './harness';

let t: TestPayload;
let member: User;
let game: Jeux;

beforeAll(async () => {
  t = await createTestPayload();
  member = await t.createUser('passePartout');
  const category = await t.payload.create({ collection: 'categoriesJeux', data: { name: 'Coop' } });
  game = await t.payload.create({
    collection: 'jeux',
    data: { name: 'Pandemic', categorie: [category.id], nbGames: 10, nbGamesAvailable: -1 },
  });
});

afterEach(() => {
  vi.useRealTimers();
  t.outbox.length = 0;
});

afterAll(async () => {
  await t.destroy();
});

const RETURN_DATE = '2099-06-15T14:30:00.000Z';

const borrow = (borrowerName: string, borrower?: string) =>
  t.payload.create({
    collection: 'emprunts',
    data: { games: [game.id], borrowerName, borrower, dateRetour: RETURN_DATE },
    user: member,
  });

/** Reminder jobs still pending for a borrower, as the job queue sees them. */
const pendingReminders = async (borrowerName: string) => {
  const jobs = await t.payload.find({
    collection: 'payload-jobs',
    where: { completedAt: { exists: false }, hasError: { not_equals: true } },
    pagination: false,
  });
  return jobs.docs
    .filter((job) => (job.input as { name?: string } | null)?.name === borrowerName)
    .map((job) => ({ task: job.taskSlug, waitUntil: job.waitUntil }));
};

describe('borrow reminders', () => {
  it('reminds the borrower at 9:00 the day before the return date', async () => {
    await borrow('Alice', 'alice@example.com');

    expect(await pendingReminders('Alice')).toContainEqual({
      task: 'sendClientReminder',
      waitUntil: '2099-06-14T09:00:00.000Z',
    });
  });

  it('reminds the member who recorded the borrow at 9:00 the day after the return date', async () => {
    await borrow('Bob', 'bob@example.com');

    expect(await pendingReminders('Bob')).toContainEqual({
      task: 'sendAdminReminder',
      waitUntil: '2099-06-16T09:00:00.000Z',
    });
  });

  it('only reminds the member when the borrower left no email', async () => {
    await borrow('Chloé');

    expect(await pendingReminders('Chloé')).toEqual([
      { task: 'sendAdminReminder', waitUntil: '2099-06-16T09:00:00.000Z' },
    ]);
  });

  it('emails the borrower the games to bring back once the reminder is due', async () => {
    await borrow('Dan', 'dan@example.com');

    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2099-06-14T09:00:01.000Z') });
    await t.payload.jobs.run();

    expect(t.outbox).toContainEqual({
      to: 'dan@example.com',
      subject: 'Emprunt Jeux de Société - Rappel',
      html: expect.stringContaining('Vous devez rendre les jeux Pandemic dans moins de 24 heures.'),
    });
  });
});

describe('returning a borrow', () => {
  it('cancels its pending reminders', async () => {
    const emprunt = await borrow('Eve', 'eve@example.com');

    await t.payload.delete({ collection: 'emprunts', id: emprunt.id, user: member });

    expect(await pendingReminders('Eve')).toEqual([]);
  });

  it("keeps other borrows' reminders", async () => {
    await borrow('Fanny', 'fanny@example.com');
    const returned = await borrow('Gus', 'gus@example.com');

    await t.payload.delete({ collection: 'emprunts', id: returned.id, user: member });

    expect(await pendingReminders('Fanny')).toHaveLength(2);
  });
});
