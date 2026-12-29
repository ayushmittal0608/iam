import { pgTable, text, pgEnum, index } from "drizzle-orm/pg-core";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

export const hierarchyNodeType = pgEnum("hierarchy_node_type", [
  "ROOT",
  "OU",
  "ACCOUNT",
  "USER",
]);

export const hierarchyNodes = pgTable(
  "hierarchy_nodes",
  {
    nodeId: text("node_id").primaryKey(),
    parentId: text("parent_id").references(
      (): AnyPgColumn => hierarchyNodes.nodeId,
      { onDelete: "restrict" },
    ),
    nodeType: hierarchyNodeType("node_type").notNull(),
    name: text("name").notNull(),
  },
  (table) => ({
    parentIdx: index("hierarchy_nodes_parent_id_idx").on(table.parentId),
    typeIdx: index("hierarchy_nodes_node_type_idx").on(table.nodeType),
  }),
);
