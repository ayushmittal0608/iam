import { pgTable, text, pgEnum, index } from "drizzle-orm/pg-core";

export const attachmentEntityType = pgEnum("attachment_entity_type", [
  "USER",
  "GROUP",
  "ROLE",
  "POLICY",
  "RESOURCE",
  "SCP",
  "NODE",
]);

/**
 * Polymorphic relationship table.
 * source_id and target_id intentionally do not have ordinary foreign keys:
 * their referenced table depends on source_type / target_type.
 * Enforce valid references in the service layer, or replace this design
 * with typed join tables if database-level referential integrity is required.
 */
export const attachments = pgTable(
  "attachments",
  {
    attachmentId: text("attachment_id").primaryKey(),
    sourceType: attachmentEntityType("source_type").notNull(),
    sourceId: text("source_id").notNull(),
    targetType: attachmentEntityType("target_type").notNull(),
    targetId: text("target_id").notNull(),
  },
  (table) => ({
    sourceIdx: index("attachments_source_idx").on(table.sourceType, table.sourceId),
    targetIdx: index("attachments_target_idx").on(table.targetType, table.targetId),
    pairIdx: index("attachments_pair_idx").on(
      table.sourceType,
      table.sourceId,
      table.targetType,
      table.targetId,
    ),
  }),
);
