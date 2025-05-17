import { pgTable, serial, text, integer, boolean, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./schema";

// Plaid Bank Accounts table
export const plaidBankAccounts = pgTable("plaid_bank_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  accountId: text("account_id").notNull(),
  accountName: text("account_name").notNull(),
  accountMask: text("account_mask"),
  accountType: text("account_type").notNull(),
  accountSubtype: text("account_subtype"),
  institutionName: text("institution_name"),
  isDefault: boolean("is_default").default(false).notNull(),
  isVerified: boolean("is_verified").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index("idx_plaid_bank_accounts_user_id").on(table.userId),
    accountIdIdx: index("idx_plaid_bank_accounts_account_id").on(table.accountId),
    uniqueUserAccount: index("unique_user_account").on(table.userId, table.accountId).unique(),
  };
});

export const insertPlaidBankAccountSchema = createInsertSchema(plaidBankAccounts, {
  accountName: (schema) => schema.min(2, "Account name must be at least 2 characters"),
  accountType: (schema) => schema.min(2, "Account type must be at least 2 characters"),
});

export type InsertPlaidBankAccount = z.infer<typeof insertPlaidBankAccountSchema>;
export type PlaidBankAccount = typeof plaidBankAccounts.$inferSelect;