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
import { Jeux } from './collections/Jeux';
import { CategorieJeux } from './collections/CategoriesJeux';
import { Emprunts } from './collections/Emprunts';
import { HistoriqueEmprunt } from './collections/HistoriqueEmprunt';
import { sendClientReminderTask } from './tasks/sendClientReminder';
import { sendAdminReminderTask } from './tasks/sendAdminReminder';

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
      actions: ['./components/payload/Action/index.tsx'],
    },
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    dateFormat: 'dd/mm/yyyy hh:mm',
  },
  collections: [Users, Jeux, CategorieJeux, Emprunts, HistoriqueEmprunt],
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
  sharp,
  email: nodemailerAdapter({
    defaultFromAddress: 'cag@rezoleo.fr',
    defaultFromName: 'CAG',
    // Tests replace this adapter; don't let importing the config dial the SMTP server.
    skipVerify: process.env.NODE_ENV === 'test',
    transportOptions: {
      host: process.env.SMTP_HOST || '',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      tls: { rejectUnauthorized: false },
      // auth: {
      //   user: process.env.SMTP_USER || '',
      //   pass: process.env.SMTP_PASSWORD || '',
      // },
    },
  }),
  jobs: {
    access: {
      run: ({ req }) => {
        return !!req.user;
      },
    },
    autoRun: [
      {
        cron: '0 * * * *', // Runs every hour
      },
    ],
    tasks: [sendClientReminderTask, sendAdminReminderTask],
  },
});

export default buildConfig(createPayloadOptions());
