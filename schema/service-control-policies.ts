import { pgTable, text, index } from "drizzle-orm/pg-core";
import { policies } from "./policies";

export const serviceControlPolicies = pgTable(
  "service_control_policies",
  {
    scpId: text("scp_id").primaryKey(),
    name: text("name").notNull(),
    policyId: text("policy_id")
      .notNull()
      .references(() => policies.policyId, { onDelete: "restrict" }),
  },
  (table) => ({
    policyIdx: index("service_control_policies_policy_id_idx").on(table.policyId),
  }),
);
