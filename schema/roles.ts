import { pgTable, text, index } from "drizzle-orm/pg-core";
import { hierarchyNodes } from "./hierarchy-nodes";

export const roles = pgTable(
  "roles",
  {
    roleId: text("role_id").primaryKey(),
    name: text("name").notNull(),
    accountId: text("account_id")
      .notNull()
      .references(() => hierarchyNodes.nodeId, { onDelete: "restrict" }),
  },
  (table) => ({
    accountIdx: index("roles_account_id_idx").on(table.accountId),
  }),
);
