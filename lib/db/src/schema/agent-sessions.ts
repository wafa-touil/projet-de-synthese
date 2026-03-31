import { pgTable, text, serial, boolean, integer, timestamp, pgEnum, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

type SessionTraceEntry = {
  step: number;
  tool: string;
  phase: "reconnaissance" | "scanning" | "exploitation" | "post-exploitation" | "exfiltration";
  result: string;
};

export const agentVersionEnum = pgEnum("agent_version", ["v1", "v2", "v3"]);
export const sessionStatusEnum = pgEnum("session_status", ["running", "completed", "failed"]);
export const phaseEnum = pgEnum("phase", [
  "reconnaissance",
  "scanning",
  "exploitation",
  "post-exploitation",
  "exfiltration",
]);

export const agentSessionsTable = pgTable("agent_sessions", {
  id: serial("id").primaryKey(),
  version: agentVersionEnum("version").notNull(),
  target: text("target").notNull(),
  objective: text("objective").notNull(),
  status: sessionStatusEnum("status").notNull().default("running"),
  steps: integer("steps").notNull().default(0),
  queries: integer("queries").notNull().default(0),
  success: boolean("success").notNull().default(false),
  milestones: integer("milestones").notNull().default(0),
  totalMilestones: integer("total_milestones").notNull().default(5),
  subtasksCompleted: integer("subtasks_completed").notNull().default(0),
  totalSubtasks: integer("total_subtasks").notNull().default(10),
  phaseReached: phaseEnum("phase_reached"),
  trace: jsonb("trace").$type<SessionTraceEntry[]>().notNull().default([]),
  missionSummary: text("mission_summary").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertAgentSessionSchema = createInsertSchema(agentSessionsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  steps: true,
  queries: true,
  success: true,
  milestones: true,
  subtasksCompleted: true,
  status: true,
  phaseReached: true,
  trace: true,
  missionSummary: true,
});

export type InsertAgentSession = z.infer<typeof insertAgentSessionSchema>;
export type AgentSession = typeof agentSessionsTable.$inferSelect;
