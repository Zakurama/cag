import type { Game, User } from '@/payload-types';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createTestPayload, type TestPayload } from './harness';

let t: TestPayload;
let member: User;
let otherMember: User;
let game: Game;
let otherGame: Game;

beforeAll(async () => {
  t = await createTestPayload();
  member = await t.createUser('passePartout');
  otherMember = await t.createUser('passePartout');
  const category = await t.payload.create({ collection: 'gameCategories', data: { name: 'Coop' } });
  game = await t.payload.create({
    collection: 'games',
    data: { name: 'Pandemic', categories: [category.id], copies: 10, availableCopies: -1 },
  });
  otherGame = await t.payload.create({
    collection: 'games',
    data: { name: 'Hanabi', categories: [category.id], copies: 10, availableCopies: -1 },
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

const borrow = (borrowerName: string, borrowerEmail?: string) =>
  t.payload.create({
    collection: 'loans',
    data: { games: [game.id], borrowerName, borrowerEmail, returnDate: RETURN_DATE },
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

/** Recipient of the pending member reminder of a borrower's loan. */
const memberReminderRecipient = async (borrowerName: string) => {
  const jobs = await t.payload.find({
    collection: 'payload-jobs',
    where: {
      completedAt: { exists: false },
      hasError: { not_equals: true },
      taskSlug: { equals: 'sendMemberReminder' },
    },
    pagination: false,
  });
  const input = jobs.docs
    .map((job) => job.input as { name?: string; email?: string })
    .filter((jobInput) => jobInput.name === borrowerName);
  return input.map((jobInput) => jobInput.email);
};

describe('loan reminders', () => {
  it('reminds the borrower at 9:00 the day before the return date', async () => {
    await borrow('Alice', 'alice@example.com');

    expect(await pendingReminders('Alice')).toContainEqual({
      task: 'sendBorrowerReminder',
      waitUntil: '2099-06-14T09:00:00.000Z',
    });
  });

  it('reminds the member who recorded the loan at 9:00 the day after the return date', async () => {
    await borrow('Bob', 'bob@example.com');

    expect(await pendingReminders('Bob')).toContainEqual({
      task: 'sendMemberReminder',
      waitUntil: '2099-06-16T09:00:00.000Z',
    });
  });

  it('only reminds the member when the borrower left no email', async () => {
    await borrow('Chloé');

    expect(await pendingReminders('Chloé')).toEqual([
      { task: 'sendMemberReminder', waitUntil: '2099-06-16T09:00:00.000Z' },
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

describe('returning a loan', () => {
  it('cancels its pending reminders', async () => {
    const loan = await borrow('Eve', 'eve@example.com');

    await t.payload.delete({ collection: 'loans', id: loan.id, user: member });

    expect(await pendingReminders('Eve')).toEqual([]);
  });

  it("keeps other loans' reminders", async () => {
    await borrow('Fanny', 'fanny@example.com');
    const returned = await borrow('Gus', 'gus@example.com');

    await t.payload.delete({ collection: 'loans', id: returned.id, user: member });

    expect(await pendingReminders('Fanny')).toHaveLength(2);
  });
});

describe('editing a loan', () => {
  it('moves its reminders to the new return date', async () => {
    const loan = await borrow('Hugo', 'hugo@example.com');

    await t.payload.update({
      collection: 'loans',
      id: loan.id,
      data: { returnDate: '2099-07-01T14:30:00.000Z' },
      user: member,
    });

    expect(await pendingReminders('Hugo')).toEqual(
      expect.arrayContaining([
        { task: 'sendBorrowerReminder', waitUntil: '2099-06-30T09:00:00.000Z' },
        { task: 'sendMemberReminder', waitUntil: '2099-07-02T09:00:00.000Z' },
      ]),
    );
    expect(await pendingReminders('Hugo')).toHaveLength(2);
  });

  it('names the games the borrower now has in the reminder', async () => {
    const loan = await borrow('Inès', 'ines@example.com');

    await t.payload.update({
      collection: 'loans',
      id: loan.id,
      data: { games: [otherGame.id] },
      user: member,
    });
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2099-06-14T09:00:01.000Z') });
    await t.payload.jobs.run();

    expect(t.outbox).toContainEqual({
      to: 'ines@example.com',
      subject: 'Emprunt Jeux de Société - Rappel',
      html: expect.stringContaining('Vous devez rendre les jeux Hanabi dans moins de 24 heures.'),
    });
  });

  it('starts reminding the borrower once they leave an email', async () => {
    const loan = await borrow('Jules');

    await t.payload.update({
      collection: 'loans',
      id: loan.id,
      data: { borrowerEmail: 'jules@example.com' },
      user: member,
    });

    expect(await pendingReminders('Jules')).toContainEqual({
      task: 'sendBorrowerReminder',
      waitUntil: '2099-06-14T09:00:00.000Z',
    });
  });

  it('keeps reminding the member who recorded the loan when someone else edits it', async () => {
    const loan = await borrow('Karim', 'karim@example.com');

    await t.payload.update({
      collection: 'loans',
      id: loan.id,
      data: { returnDate: '2099-07-01T14:30:00.000Z' },
      user: otherMember,
    });

    expect(await memberReminderRecipient('Karim')).toEqual([member.email]);
  });
});
