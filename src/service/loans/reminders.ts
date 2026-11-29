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
 * Queues the reminders of a loan and returns their job ids:
 * the borrower (when they left an email) at 9:00 the day before the return date,
 * and the member who recorded it (`memberEmail`) at 9:00 the day after. Past dates are skipped.
 */
export async function scheduleReminders(
  loan: Loan,
  games: Game[],
  memberEmail: string | undefined,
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

  if (memberEmail && returnDate > now) {
    const job = await req.payload.jobs.queue({
      task: 'sendMemberReminder',
      input: { ...input, email: memberEmail },
      waitUntil: atReminderHour(returnDate, MEMBER_REMINDER_DAY_OFFSET),
      req,
    });
    jobIds.push(job.id);
  }

  return jobIds;
}

/**
 * Whether an edit changed what the reminders say or when they are due: the return date, the
 * borrower's name or email, or the games.
 */
export function remindersOutdated(previous: Loan, current: Loan): boolean {
  const gameIds = (loan: Loan) =>
    (loan.games ?? [])
      .map((game) => (typeof game === 'object' ? game.id : game))
      .sort((a, b) => a - b)
      .join();
  return (
    new Date(previous.returnDate).getTime() !== new Date(current.returnDate).getTime() ||
    previous.borrowerName !== current.borrowerName ||
    (previous.borrowerEmail ?? '') !== (current.borrowerEmail ?? '') ||
    gameIds(previous) !== gameIds(current)
  );
}

/** Email of the member who recorded the loan, or undefined if their account was deleted. */
export async function recorderEmail(loan: Loan, req: PayloadRequest) {
  const creator = loan.createdBy;
  if (!creator) return undefined;
  if (typeof creator === 'object') return creator.email;
  const user = await req.payload.findByID({ collection: 'users', id: creator, depth: 0, req });
  return user.email;
}

/** Cancels the given reminder jobs. An empty list cancels nothing. */
export async function cancelReminders(jobIds: Loan['jobIds'], req: PayloadRequest) {
  if (!jobIds?.length) return;
  await req.payload.jobs.cancel({ where: { id: { in: jobIds } }, req });
}
