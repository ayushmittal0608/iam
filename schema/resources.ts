import { pgTable, text, uniqueIndex, index } from "drizzle-orm/pg-core";

export const resources = pgTable(
  "resources",
  {
    resourceId: text("resource_id").primaryKey(),
    resourceType: text("resource_type").notNull(),
    resourceName: text("resource_name").notNull(),
    arn: text("arn").notNull(),
  },
  (table) => ({
    arnUnique: uniqueIndex("resources_arn_unique").on(table.arn),
    typeIdx: index("resources_resource_type_idx").on(table.resourceType),
  }),
);
