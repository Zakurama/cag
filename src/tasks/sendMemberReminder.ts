import memberReminderEmail from '@/service/email/memberReminderEmail';
import { REMINDER_EMAIL_SUBJECT } from '@/service/email/constants';
import { TaskConfig, TaskHandler } from 'payload';
import { REMINDER_INPUT_SCHEMA } from './constants';

export const sendMemberReminder: TaskHandler<'sendMemberReminder'> = async ({ input, req }) => {
  const { email, name, gamesName } = input;

  await req.payload.sendEmail({
    to: email,
    subject: REMINDER_EMAIL_SUBJECT,
    html: memberReminderEmail(name, gamesName),
  });

  return { output: {} };
};

export const sendMemberReminderTask: TaskConfig<'sendMemberReminder'> = {
  slug: 'sendMemberReminder',
  inputSchema: REMINDER_INPUT_SCHEMA,
  handler: sendMemberReminder,
};
