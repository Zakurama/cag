import type { Emprunt, Jeux } from '@/payload-types';
import type { PayloadRequest } from 'payload';

const REMINDER_HOUR = 9;

const atReminderHour = (returnDate: Date, dayOffset: number) => {
  const date = new Date(returnDate);
  date.setDate(returnDate.getDate() + dayOffset);
  date.setHours(REMINDER_HOUR, 0, 0, 0);
  return date;
};

/**
 * Queues the reminders of a new borrow and returns their job ids:
 * the borrower (when they left an email) at 9:00 the day before the return date,
 * and the member who recorded it at 9:00 the day after. Past dates are skipped.
 */
export async function scheduleReminders(
  emprunt: Emprunt,
  games: Jeux[],
  req: PayloadRequest,
): Promise<number[]> {
  const now = new Date();
  const returnDate = new Date(emprunt.dateRetour);
  const input = { gamesName: games.map((g) => g.name), name: emprunt.borrowerName };
  const jobIds: number[] = [];

  const borrowerReminder = atReminderHour(returnDate, -1);
  if (emprunt.borrower && borrowerReminder > now) {
    const job = await req.payload.jobs.queue({
      task: 'sendClientReminder',
      input: { ...input, email: emprunt.borrower },
      waitUntil: borrowerReminder,
      req,
    });
    jobIds.push(job.id);
  }

  if (req.user?.email && returnDate > now) {
    const job = await req.payload.jobs.queue({
      task: 'sendAdminReminder',
      input: { ...input, email: req.user.email },
      waitUntil: atReminderHour(returnDate, 1),
      req,
    });
    jobIds.push(job.id);
  }

  return jobIds;
}

/** Cancels the given reminder jobs. An empty list cancels nothing. */
export async function cancelReminders(jobIds: Emprunt['jobIds'], req: PayloadRequest) {
  if (!jobIds?.length) return;
  await req.payload.jobs.cancel({ where: { id: { in: jobIds } }, req });
}
