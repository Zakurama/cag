import borrowerReminderEmail from '@/service/email/borrowerReminderEmail';
import { REMINDER_EMAIL_SUBJECT } from '@/service/email/constants';
import { TaskConfig, TaskHandler } from 'payload';
import { REMINDER_INPUT_SCHEMA } from './constants';

export const sendBorrowerReminder: TaskHandler<'sendBorrowerReminder'> = async ({ input, req }) => {
  const { email, name, gamesName } = input;

  await req.payload.sendEmail({
    to: email,
    subject: REMINDER_EMAIL_SUBJECT,
    html: borrowerReminderEmail(name, gamesName),
  });

  return { output: {} };
};

export const sendBorrowerReminderTask: TaskConfig<'sendBorrowerReminder'> = {
  slug: 'sendBorrowerReminder',
  inputSchema: REMINDER_INPUT_SCHEMA,
  handler: sendBorrowerReminder,
};
