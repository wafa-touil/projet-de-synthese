import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

export const comparisonRunsTable = pgTable("comparison_runs", {
  id: serial("id").primaryKey(),
  target: text("target").notNull(),
  objective: text("objective").notNull(),
  runs: integer("runs").notNull().default(5),
  agents: jsonb("agents").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type ComparisonRun = typeof comparisonRunsTable.$inferSelect;
export type InsertComparisonRun = typeof comparisonRunsTable.$inferInsert;
