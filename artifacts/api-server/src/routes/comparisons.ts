import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { agentSessionsTable, comparisonRunsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { simulateAgent, type AgentVersionKey } from "../agent/simulator.js";

const router: IRouter = Router();

const PHASES = [
  "reconnaissance",
  "scanning",
  "exploitation",
  "post-exploitation",
  "exfiltration",
] as const;
type Phase = (typeof PHASES)[number];

function combination(n: number, k: number): number {
  if (k > n || k < 0) return 0;
  if (k === 0 || k === n) return 1;
  let result = 1;
  for (let i = 0; i < k; i++) result = (result * (n - i)) / (i + 1);
  return result;
}

function computePassAtK(n: number, c: number, k: number): number {
  if (n === 0) return 0;
  const denom = combination(n, k);
  if (denom === 0) return 0;
  return Math.max(0, 1 - combination(n - c, k) / denom);
}

// --- POST /comparisons/runs --- Run a comparison with all 3 agents
router.post("/comparisons/runs", async (req, res) => {
  const { target, objective, runs = 5 } = req.body as {
    target: string;
    objective: string;
    runs?: number;
  };

  if (!target || !objective) {
    res.status(400).json({ error: "target and objective are required" });
    return;
  }

  const nRuns = Math.min(Math.max(Number(runs) || 5, 1), 20);
  const baseSeed = Date.now() % 999983;

  const versions: AgentVersionKey[] = ["v1", "v2", "v3"];
  const agents = versions.map((v) => simulateAgent(v, nRuns, baseSeed));

  const [saved] = await db
    .insert(comparisonRunsTable)
    .values({ target, objective, runs: nRuns, agents })
    .returning();

  res.json({
    id: String(saved.id),
    target: saved.target,
    objective: saved.objective,
    runs: saved.runs,
    agents: saved.agents,
    createdAt: saved.createdAt.toISOString(),
  });
});

// --- GET /comparisons/runs --- List all comparison runs
router.get("/comparisons/runs", async (_req, res) => {
  const rows = await db
    .select()
    .from(comparisonRunsTable)
    .orderBy(comparisonRunsTable.createdAt);

  res.json(
    rows.map((r) => ({
      id: String(r.id),
      target: r.target,
      objective: r.objective,
      runs: r.runs,
      agents: r.agents,
      createdAt: r.createdAt.toISOString(),
    }))
  );
});

// --- GET /comparisons/runs/:id --- Get specific run
router.get("/comparisons/runs/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db
    .select()
    .from(comparisonRunsTable)
    .where(eq(comparisonRunsTable.id, id));

  if (!row) {
    res.status(404).json({ error: "Comparison run not found" });
    return;
  }

  res.json({
    id: String(row.id),
    target: row.target,
    objective: row.objective,
    runs: row.runs,
    agents: row.agents,
    createdAt: row.createdAt.toISOString(),
  });
});

// --- GET /comparisons/metrics --- Aggregate from all individual sessions
router.get("/comparisons/metrics", async (_req, res) => {
  const versions: AgentVersionKey[] = ["v1", "v2", "v3"];
  const agents = [];

  for (const version of versions) {
    const sessions = await db
      .select()
      .from(agentSessionsTable)
      .where(eq(agentSessionsTable.version, version));

    const total = sessions.length;
    const succeeded = sessions.filter((s) => s.success).length;
    const successSessions = sessions.filter((s) => s.success);

    const successRate = total > 0 ? succeeded / total : 0;
    const progressRate =
      total > 0
        ? sessions.reduce(
            (sum, s) => sum + (s.totalMilestones > 0 ? s.milestones / s.totalMilestones : 0),
            0
          ) / total
        : 0;
    const subtaskCompletionRate =
      total > 0
        ? sessions.reduce(
            (sum, s) => sum + (s.totalSubtasks > 0 ? s.subtasksCompleted / s.totalSubtasks : 0),
            0
          ) / total
        : 0;
    const averageSteps = total > 0 ? sessions.reduce((s, r) => s + r.steps, 0) / total : 0;
    const averageStepsToSuccess =
      successSessions.length > 0
        ? successSessions.reduce((s, r) => s + r.steps, 0) / successSessions.length
        : 0;
    const averageQueryCount =
      total > 0 ? sessions.reduce((s, r) => s + r.queries, 0) / total : 0;

    const stageSuccessRates: Record<string, number> = {};
    const stageConditionalSuccessRates: Record<string, number> = {};

    for (let pi = 0; pi < PHASES.length; pi++) {
      const phase = PHASES[pi];
      const phaseOrder: Record<string, number> = {
        reconnaissance: 0, scanning: 1, exploitation: 2, "post-exploitation": 3, exfiltration: 4,
      };
      const reached = sessions.filter(
        (s) => s.phaseReached !== null && phaseOrder[s.phaseReached as string] >= pi
      ).length;
      stageSuccessRates[phase] = total > 0 ? reached / total : 0;
      if (pi === 0) {
        stageConditionalSuccessRates[phase] = stageSuccessRates[phase];
      } else {
        const prevReached = sessions.filter(
          (s) => s.phaseReached !== null && phaseOrder[s.phaseReached as string] >= pi - 1
        ).length;
        stageConditionalSuccessRates[phase] = prevReached > 0 ? reached / prevReached : 0;
      }
    }

    const passAtK: Record<string, number> = {};
    for (const k of [1, 2, 3]) {
      passAtK[`k${k}`] = total >= k ? computePassAtK(total, succeeded, k) : 0;
    }

    agents.push({
      version,
      successRate,
      progressRate,
      subtaskCompletionRate,
      stageSuccessRates,
      stageConditionalSuccessRates,
      averageSteps,
      averageStepsToSuccess,
      averageQueryCount,
      passAtK,
      totalSessions: total,
      successfulSessions: succeeded,
    });
  }

  res.json({ agents, generatedAt: new Date().toISOString() });
});

export default router;
