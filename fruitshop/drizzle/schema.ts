import { pgTable, uniqueIndex, serial, text, timestamp, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const role = pgEnum("Role", ['USER', 'ADMIN'])


export const user = pgTable("User", {
	id: serial().primaryKey().notNull(),
	email: text().notNull(),
	passwordHash: text().notNull(),
	role: role().default('USER').notNull(),
	createdAt: timestamp({ precision: 3, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
}, (table) => [
	uniqueIndex("User_email_key").using("btree", table.email.asc().nullsLast().op("text_ops")),
]);
