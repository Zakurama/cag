import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import path from 'path';
import { buildConfig, type Config } from 'payload';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { nodemailerAdapter } from '@payloadcms/email-nodemailer';
import { fr } from '@payloadcms/translations/languages/fr';
import { en } from '@payloadcms/translations/languages/en';

import { Users } from './collections/Users';
import { Games } from './collections/Games';
import { GameCategories } from './collections/GameCategories';
import { Loans } from './collections/Loans';
import { LoanHistory } from './collections/LoanHistory';
import { isMember } from './service/accessControl';
import { restrictDocumentLocksToMembers } from './service/users/documentLocks';
import { sendBorrowerReminderTask } from './tasks/sendBorrowerReminder';
import { sendMemberReminderTask } from './tasks/sendMemberReminder';
import { DATE_TIME_FORMAT } from './utils/time/constants';

const EMAIL_FROM_ADDRESS = 'cag@rezoleo.fr';
const EMAIL_FROM_NAME = 'CAG';
const DEFAULT_SMTP_PORT = '587';
/** Due reminder jobs are picked up at the start of every hour. */
const EVERY_HOUR = '0 * * * *';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

/**
 * Raw Payload options, exported so integration tests can build an isolated instance
 * (in-memory database, captured emails, no cron) from the exact same collections and hooks.
 * A factory, because buildConfig mutates what it is given (it appends Payload's own
 * collections): every instance needs fresh options.
 */
export const createPayloadOptions = (): Config => ({
  admin: {
    components: {
      header: ['./components/payload/Header/index.tsx'],
      beforeLogin: ['./components/payload/ClaLogin/index.tsx'],
      views: {
        login: { Component: './components/payload/SignIn/index.tsx', path: '/login' },
        logout: { Component: './components/payload/SignOut/index.tsx', path: '/logout' },
      },
      actions: ['./components/payload/Action/index.tsx'],
    },
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    dateFormat: DATE_TIME_FORMAT,
  },
  collections: [Users, Games, GameCategories, Loans, LoanHistory],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URI || '',
    },
  }),
  i18n: {
    fallbackLanguage: 'fr',
    supportedLanguages: { fr, en },
  },
  onInit: restrictDocumentLocksToMembers,
  sharp,
  email: nodemailerAdapter({
    defaultFromAddress: EMAIL_FROM_ADDRESS,
    defaultFromName: EMAIL_FROM_NAME,
    // Tests replace this adapter; don't let importing the config dial the SMTP server.
    skipVerify: process.env.NODE_ENV === 'test',
    transportOptions: {
      host: process.env.SMTP_HOST || '',
      port: parseInt(process.env.SMTP_PORT || DEFAULT_SMTP_PORT, 10),
      tls: { rejectUnauthorized: false },
      // auth: {
      //   user: process.env.SMTP_USER || '',
      //   pass: process.env.SMTP_PASSWORD || '',
      // },
    },
  }),
  jobs: {
    access: {
      run: isMember,
    },
    autoRun: [
      {
        cron: EVERY_HOUR,
      },
    ],
    tasks: [sendBorrowerReminderTask, sendMemberReminderTask],
  },
});

export default buildConfig(createPayloadOptions());
