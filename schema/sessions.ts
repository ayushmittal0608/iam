import { pgTable, text, pgEnum, timestamp, index } from "drizzle-orm/pg-core";
import { hierarchyNodes } from "./hierarchy-nodes";
import { roles } from "./roles";
import { policies } from "./policies";

export const sessionStatus = pgEnum("session_status", [
  "ACTIVE",
  "EXPIRED",
  "REVOKED",
]);

export const sessions = pgTable(
  "sessions",
  {
    sessionId: text("session_id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => hierarchyNodes.nodeId, { onDelete: "restrict" }),
    accountId: text("account_id")
      .notNull()
      .references(() => hierarchyNodes.nodeId, { onDelete: "restrict" }),
    roleId: text("role_id")
      .notNull()
      .references(() => roles.roleId, { onDelete: "restrict" }),
    sessionPolicyId: text("session_policy_id").references(
      () => policies.policyId,
      { onDelete: "set null" },
    ),
    status: sessionStatus("status").notNull().default("ACTIVE"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
  },
  (table) => ({
    userIdx: index("sessions_user_id_idx").on(table.userId),
    accountIdx: index("sessions_account_id_idx").on(table.accountId),
    roleIdx: index("sessions_role_id_idx").on(table.roleId),
    statusIdx: index("sessions_status_idx").on(table.status),
  }),
);
