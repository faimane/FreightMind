import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  varchar,
  json,
  boolean,
  index
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './schema';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

// Plaid bank accounts table
export const plaidAccounts = pgTable('plaid_bank_accounts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  plaidItemId: varchar('plaid_item_id').notNull(),
  plaidAccessToken: varchar('plaid_access_token').notNull(),
  accountId: varchar('account_id').notNull(),
  accountName: varchar('account_name').notNull(),
  accountMask: varchar('account_mask'),
  accountType: varchar('account_type').notNull(),
  accountSubtype: varchar('account_subtype'),
  routingNumber: varchar('routing_number').notNull(),
  accountNumber: varchar('account_number').notNull(),
  status: varchar('status', { length: 50 }).default('active'),
  errorMessage: text('error_message'),
  metadata: json('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIndex: index('plaid_bank_accounts_user_id_idx').on(table.userId),
    plaidItemIdIndex: index('plaid_bank_accounts_plaid_item_id_idx').on(table.plaidItemId)
  };
});

// Relations
export const plaidAccountsRelations = relations(plaidAccounts, ({ one }) => ({
  user: one(users, {
    fields: [plaidAccounts.userId],
    references: [users.id],
  }),
}));

// Schemas for validation
export const plaidAccountsInsertSchema = createInsertSchema(plaidAccounts);
export type PlaidAccountInsert = z.infer<typeof plaidAccountsInsertSchema>;

export const plaidAccountsSelectSchema = createSelectSchema(plaidAccounts);
export type PlaidAccount = z.infer<typeof plaidAccountsSelectSchema>;

// Schema for updating a plaid account
export const plaidAccountsUpdateSchema = createSelectSchema(plaidAccounts).omit({
  id: true,
  userId: true,
  createdAt: true,
});
export type PlaidAccountUpdate = z.infer<typeof plaidAccountsUpdateSchema>;