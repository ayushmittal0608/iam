import { pgTable, text, pgEnum, index } from "drizzle-orm/pg-core";
import { resources } from "./resources";

export const policyType = pgEnum("policy_type", [
  "IDENTITY",
  "RESOURCE",
  "PERMISSIONS_BOUNDARY",
  "SESSION",
]);

export const policies = pgTable(
  "policies",
  {
    policyId: text("policy_id").primaryKey(),
    name: text("name").notNull(),
    policyType: policyType("policy_type").notNull(),
    resourceId: text("resource_id").references(() => resources.resourceId, {
      onDelete: "set null",
    }),
    // Store the IAM-style policy document as JSON text for this starter schema.
    document: text("document"),
    version: text("version").notNull().default("1"),
  },
  (table) => ({
    typeIdx: index("policies_policy_type_idx").on(table.policyType),
    resourceIdx: index("policies_resource_id_idx").on(table.resourceId),
  }),
);
