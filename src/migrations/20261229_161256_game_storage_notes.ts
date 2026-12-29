import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`games\` ADD \`storage_location\` text;`)
  await db.run(sql`ALTER TABLE \`games\` ADD \`notes\` text;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`games\` DROP COLUMN \`storage_location\`;`)
  await db.run(sql`ALTER TABLE \`games\` DROP COLUMN \`notes\`;`)
}
