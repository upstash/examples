import { mysqlTable, timestamp, varchar } from 'drizzle-orm/mysql-core';

/**
 * Users live in the database, sessions live in Upstash Redis.
 */
export const users = mysqlTable('users', {
	id: varchar('id', { length: 255 }).primaryKey(),
	createdAt: timestamp('createdAt').defaultNow().notNull(),
	updatedAt: timestamp('updatedAt').defaultNow().onUpdateNow().notNull(),
	email: varchar('email', { length: 191 }).notNull().unique(),
	passwordHash: varchar('password_hash', { length: 255 }).notNull()
});
