import memberReminderEmail from '@/service/email/memberReminderEmail';
import { TaskConfig, TaskHandler } from 'payload';

export const sendMemberReminder: TaskHandler<'sendMemberReminder'> = async ({
  input,
  req,
}) => {
  const { email, name, gamesName } = input;

  await req.payload.sendEmail({
    to: email,
    subject: 'Emprunt Jeux de Société - Rappel',
    html: memberReminderEmail(name, gamesName),
  });

  return {
    output: {},
  };
};

export const sendMemberReminderTask: TaskConfig<'sendMemberReminder'> = {
  slug: 'sendMemberReminder',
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
  handler: sendMemberReminder,
};
