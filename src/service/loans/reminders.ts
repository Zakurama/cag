import type { Loan, Game } from '@/payload-types';
import type { PayloadRequest } from 'payload';
import {
  BORROWER_REMINDER_DAY_OFFSET,
  MEMBER_REMINDER_DAY_OFFSET,
  REMINDER_HOUR,
} from './constants';

const atReminderHour = (returnDate: Date, dayOffset: number) => {
  const date = new Date(returnDate);
  date.setDate(returnDate.getDate() + dayOffset);
  date.setHours(REMINDER_HOUR, 0, 0, 0);
  return date;
};

/**
 * Queues the reminders of a new loan and returns their job ids:
 * the borrower (when they left an email) at 9:00 the day before the return date,
 * and the member who recorded it at 9:00 the day after. Past dates are skipped.
 */
export async function scheduleReminders(
  loan: Loan,
  games: Game[],
  req: PayloadRequest,
): Promise<number[]> {
  const now = new Date();
  const returnDate = new Date(loan.returnDate);
  const input = { gamesName: games.map((g) => g.name), name: loan.borrowerName };
  const jobIds: number[] = [];

  const borrowerReminder = atReminderHour(returnDate, BORROWER_REMINDER_DAY_OFFSET);
  if (loan.borrowerEmail && borrowerReminder > now) {
    const job = await req.payload.jobs.queue({
      task: 'sendBorrowerReminder',
      input: { ...input, email: loan.borrowerEmail },
      waitUntil: borrowerReminder,
      req,
    });
    jobIds.push(job.id);
  }

  if (req.user?.email && returnDate > now) {
    const job = await req.payload.jobs.queue({
      task: 'sendMemberReminder',
      input: { ...input, email: req.user.email },
      waitUntil: atReminderHour(returnDate, MEMBER_REMINDER_DAY_OFFSET),
      req,
    });
    jobIds.push(job.id);
  }

  return jobIds;
}

/** Cancels the given reminder jobs. An empty list cancels nothing. */
export async function cancelReminders(jobIds: Loan['jobIds'], req: PayloadRequest) {
  if (!jobIds?.length) return;
  await req.payload.jobs.cancel({ where: { id: { in: jobIds } }, req });
}
