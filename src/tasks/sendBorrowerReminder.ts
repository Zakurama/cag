import borrowerReminderEmail from '@/service/email/borrowerReminderEmail';
import { TaskConfig, TaskHandler } from 'payload';

export const sendBorrowerReminder: TaskHandler<'sendBorrowerReminder'> = async ({
  input,
  req,
}) => {
  const { email, name, gamesName } = input;

  await req.payload.sendEmail({
    to: email,
    subject: 'Emprunt Jeux de Société - Rappel',
    html: borrowerReminderEmail(name, gamesName),
  });

  return {
    output: {},
  };
};

export const sendBorrowerReminderTask: TaskConfig<'sendBorrowerReminder'> = {
  slug: 'sendBorrowerReminder',
  inputSchema: [
    {
      type: 'text',
      name: 'email',
      required: true,
    },
    {
      type: 'text',
      name: 'name',
      required: true,
    },
    {
      type: 'text',
      name: 'gamesName',
      required: true,
      hasMany: true,
    },
  ],
  handler: sendBorrowerReminder,
};
