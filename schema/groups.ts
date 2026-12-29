import { pgTable, text, index } from "drizzle-orm/pg-core";
import { hierarchyNodes } from "./hierarchy-nodes";

export const groups = pgTable(
  "groups",
  {
    groupId: text("group_id").primaryKey(),
    name: text("name").notNull(),
    accountId: text("account_id")
      .notNull()
      .references(() => hierarchyNodes.nodeId, { onDelete: "restrict" }),
  },
  (table) => ({
    accountIdx: index("groups_account_id_idx").on(table.accountId),
  }),
);
