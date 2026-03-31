import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { agentSessionsTable, insertAgentSessionSchema } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { CreateSessionBody, GetSessionParams } from "@workspace/api-zod";
import { processSessionWithEngine } from "../agent/engine.js";

const router: IRouter = Router();

router.get("/sessions", async (req, res) => {
  const sessions = await db.select().from(agentSessionsTable).orderBy(agentSessionsTable.createdAt);
  const mapped = sessions.map((s) => ({
    id: String(s.id),
    version: s.version,
    target: s.target,
    objective: s.objective,
    status: s.status,
    steps: s.steps,
    queries: s.queries,
    success: s.success,
    milestones: s.milestones,
    totalMilestones: s.totalMilestones,
    subtasksCompleted: s.subtasksCompleted,
    totalSubtasks: s.totalSubtasks,
    phaseReached: s.phaseReached ?? null,
    trace: s.trace,
    missionSummary: s.missionSummary,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  }));
  res.json(mapped);
});

router.post("/sessions", async (req, res) => {
  const body = CreateSessionBody.parse(req.body);
  const [created] = await db
    .insert(agentSessionsTable)
    .values({
      version: body.version,
      target: body.target,
      objective: body.objective,
      totalMilestones: body.totalMilestones ?? 5,
      totalSubtasks: body.totalSubtasks ?? 10,
    })
    .returning();
  res.status(201).json({
    id: String(created.id),
    version: created.version,
    target: created.target,
    objective: created.objective,
    status: created.status,
    steps: created.steps,
    queries: created.queries,
    success: created.success,
    milestones: created.milestones,
    totalMilestones: created.totalMilestones,
    subtasksCompleted: created.subtasksCompleted,
    totalSubtasks: created.totalSubtasks,
    phaseReached: created.phaseReached ?? null,
    trace: created.trace,
    missionSummary: created.missionSummary,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  });

  void processSessionWithEngine(created.id);
});

router.get("/sessions/:id", async (req, res) => {
  const { id } = GetSessionParams.parse({ id: req.params.id });
  const [session] = await db
    .select()
    .from(agentSessionsTable)
    .where(eq(agentSessionsTable.id, Number(id)));
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }
  res.json({
    id: String(session.id),
    version: session.version,
    target: session.target,
    objective: session.objective,
    status: session.status,
    steps: session.steps,
    queries: session.queries,
    success: session.success,
    milestones: session.milestones,
    totalMilestones: session.totalMilestones,
    subtasksCompleted: session.subtasksCompleted,
    totalSubtasks: session.totalSubtasks,
    phaseReached: session.phaseReached ?? null,
    trace: session.trace,
    missionSummary: session.missionSummary,
    createdAt: session.createdAt.toISOString(),
    updatedAt: session.updatedAt.toISOString(),
  });
});

export default router;
