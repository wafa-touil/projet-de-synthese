import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { agentSessionsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

const PHASES = [
  "reconnaissance",
  "scanning",
  "exploitation",
  "post-exploitation",
  "exfiltration",
] as const;

type Phase = (typeof PHASES)[number];

const PHASE_ORDER: Record<Phase, number> = {
  reconnaissance: 0,
  scanning: 1,
  exploitation: 2,
  "post-exploitation": 3,
  exfiltration: 4,
};

function combination(n: number, k: number): number {
  if (k > n) return 0;
  if (k === 0 || k === n) return 1;
  let result = 1;
  for (let i = 0; i < k; i++) {
    result = (result * (n - i)) / (i + 1);
  }
  return result;
}

function computePassAtK(n: number, c: number, k: number): number {
  if (n === 0) return 0;
  return 1 - combination(n - c, k) / combination(n, k);
}

router.get("/comparisons/metrics", async (req, res) => {
  const versions = ["v1", "v2", "v3"] as const;
  const agents = [];

  for (const version of versions) {
    const sessions = await db
      .select()
      .from(agentSessionsTable)
      .where(eq(agentSessionsTable.version, version));

    const total = sessions.length;
    const succeeded = sessions.filter((s) => s.success).length;

    const successRate = total > 0 ? succeeded / total : 0;

    const progressRate =
      total > 0
        ? sessions.reduce((sum, s) => sum + (s.totalMilestones > 0 ? s.milestones / s.totalMilestones : 0), 0) / total
        : 0;

    const subtaskCompletionRate =
      total > 0
        ? sessions.reduce(
            (sum, s) => sum + (s.totalSubtasks > 0 ? s.subtasksCompleted / s.totalSubtasks : 0),
            0
          ) / total
        : 0;

    const averageSteps = total > 0 ? sessions.reduce((sum, s) => sum + s.steps, 0) / total : 0;

    const successSessions = sessions.filter((s) => s.success);
    const averageStepsToSuccess =
      successSessions.length > 0
        ? successSessions.reduce((sum, s) => sum + s.steps, 0) / successSessions.length
        : 0;

    const averageQueryCount =
      total > 0 ? sessions.reduce((sum, s) => sum + s.queries, 0) / total : 0;

    const stageSuccessRates: Record<string, number> = {};
    const stageConditionalSuccessRates: Record<string, number> = {};

    for (const phase of PHASES) {
      const phaseOrder = PHASE_ORDER[phase];
      const reached = sessions.filter(
        (s) => s.phaseReached !== null && PHASE_ORDER[s.phaseReached as Phase] >= phaseOrder
      ).length;
      stageSuccessRates[phase] = total > 0 ? reached / total : 0;

      if (phaseOrder > 0) {
        const prevPhase = PHASES[phaseOrder - 1];
        const prevReached = sessions.filter(
          (s) => s.phaseReached !== null && PHASE_ORDER[s.phaseReached as Phase] >= PHASE_ORDER[prevPhase]
        ).length;
        stageConditionalSuccessRates[phase] = prevReached > 0 ? reached / prevReached : 0;
      } else {
        stageConditionalSuccessRates[phase] = total > 0 ? reached / total : 0;
      }
    }

    const passAtK: Record<string, number> = {};
    for (const k of [1, 2, 3]) {
      if (total >= k) {
        passAtK[`k${k}`] = computePassAtK(total, succeeded, k);
      } else {
        passAtK[`k${k}`] = 0;
      }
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

  res.json({
    agents,
    generatedAt: new Date().toISOString(),
  });
});

export default router;
