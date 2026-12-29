import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`users\` ADD \`cla_id\` text;`)
  await db.run(sql`CREATE UNIQUE INDEX \`users_cla_id_idx\` ON \`users\` (\`cla_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`users_cla_id_idx\`;`)
  await db.run(sql`ALTER TABLE \`users\` DROP COLUMN \`cla_id\`;`)
}
