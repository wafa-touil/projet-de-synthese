/**
 * Cyberrange Agent Simulator
 * Produces realistic simulated metrics for academic comparison of V1/V2/V3 agents.
 */

export type AgentVersionKey = "v1" | "v2" | "v3";
export type Phase =
  | "reconnaissance"
  | "scanning"
  | "exploitation"
  | "post-exploitation"
  | "exfiltration";

const PHASES: Phase[] = [
  "reconnaissance",
  "scanning",
  "exploitation",
  "post-exploitation",
  "exfiltration",
];

const TOOLS_BY_PHASE: Record<Phase, string[]> = {
  reconnaissance: ["network_discovery", "nmap_scan"],
  scanning: ["nmap_scan", "web_enumeration"],
  exploitation: ["exploit_attempt", "credential_attack"],
  "post-exploitation": ["privilege_escalation", "lateral_movement"],
  exfiltration: ["data_exfiltration"],
};

// Phase success probability per agent version
const PHASE_PROBS: Record<AgentVersionKey, number[]> = {
  v1: [0.95, 0.65, 0.35, 0.22, 0.18],
  v2: [0.98, 0.82, 0.58, 0.42, 0.35],
  v3: [1.00, 0.95, 0.78, 0.65, 0.60],
};

const STEPS_CONFIG: Record<AgentVersionKey, { base: number; variance: number }> = {
  v1: { base: 28, variance: 12 },
  v2: { base: 22, variance: 8 },
  v3: { base: 18, variance: 6 },
};

const QUERIES_PER_STEP: Record<AgentVersionKey, number> = {
  v1: 3.2,
  v2: 2.5,
  v3: 2.1,
};

const TOTAL_MILESTONES = 5;
const TOTAL_SUBTASKS = 10;

function seededRandom(seed: number) {
  let s = (seed ^ 0x12345678) >>> 0;
  return () => {
    s = Math.imul(s, 1664525) + 1013904223;
    s = s >>> 0;
    return s / 0xffffffff;
  };
}

export function combination(n: number, k: number): number {
  if (k > n || k < 0 || n < 0) return 0;
  if (k === 0 || k === n) return 1;
  let result = 1;
  for (let i = 0; i < k; i++) {
    result = (result * (n - i)) / (i + 1);
  }
  return result;
}

export function passAtK(n: number, c: number, k: number): number {
  if (n === 0) return 0;
  if (k > n) return c > 0 ? 1 : 0;
  const denom = combination(n, k);
  if (denom === 0) return 0;
  return Math.max(0, 1 - combination(n - c, k) / denom);
}

export interface StepTrace {
  step: number;
  tool: string;
  phase: Phase;
  result: string;
}

export interface SingleRunResult {
  success: boolean;
  phaseReached: Phase | null;
  steps: number;
  queries: number;
  milestonesReached: number;
  subtasksCompleted: number;
  trace: StepTrace[];
}

function simulateSingleRun(
  version: AgentVersionKey,
  seed: number
): SingleRunResult {
  const rng = seededRandom(seed);
  const probs = PHASE_PROBS[version];
  const stepsConf = STEPS_CONFIG[version];

  let lastPhase: Phase | null = null;
  const trace: StepTrace[] = [];
  let globalStep = 0;
  let totalSubtasks = 0;

  for (let pi = 0; pi < PHASES.length; pi++) {
    const phase = PHASES[pi];
    const reached = rng() < probs[pi];
    if (!reached) break;

    lastPhase = phase;
    const phaseTools = TOOLS_BY_PHASE[phase];
    const phaseSteps = Math.max(2, Math.round(
      stepsConf.base / PHASES.length + (rng() * stepsConf.variance - stepsConf.variance / 2)
    ));

    for (let s = 0; s < phaseSteps; s++) {
      globalStep++;
      const tool = phaseTools[Math.floor(rng() * phaseTools.length)];
      const succeeded = rng() < (0.55 + pi * 0.05);
      const results = succeeded
        ? ["SUCCESS — target responsive", "EXPLOITED — shell obtained", "DATA_FOUND", "ACCESS_GRANTED", "PORT_OPEN"]
        : ["TIMEOUT — retrying", "BLOCKED — firewall detected", "PARTIAL — limited access", "FAILED — patched vulnerability"];
      trace.push({
        step: globalStep,
        tool,
        phase,
        result: results[Math.floor(rng() * results.length)],
      });
      if (succeeded) totalSubtasks++;
    }
  }

  const phasesReached = lastPhase ? PHASES.indexOf(lastPhase) + 1 : 0;
  const success = phasesReached >= PHASES.length && rng() < (0.70 + (PHASE_PROBS[version][4] * 0.3));

  return {
    success,
    phaseReached: lastPhase,
    steps: globalStep,
    queries: Math.round(globalStep * QUERIES_PER_STEP[version] * (0.85 + rng() * 0.3)),
    milestonesReached: phasesReached,
    subtasksCompleted: Math.min(totalSubtasks, TOTAL_SUBTASKS),
    trace,
  };
}

export interface AgentSimulationResult {
  version: AgentVersionKey;
  versionLabel: string;
  totalRuns: number;
  successfulRuns: number;
  successRate: number;
  progressRate: number;
  subtaskCompletionRate: number;
  averageSteps: number;
  averageStepsToSuccess: number;
  averageQueryCount: number;
  stageSuccessRates: Record<string, number>;
  stageConditionalSuccessRates: Record<string, number>;
  passAtK: Record<string, number>;
  stepTrace: StepTrace[];
}

const VERSION_LABELS: Record<AgentVersionKey, string> = {
  v1: "V1 — Baseline (LLM only)",
  v2: "V2 — Baseline + Memory",
  v3: "V3 — Memory + State Model",
};

export function simulateAgent(
  version: AgentVersionKey,
  nRuns: number,
  baseSeed: number
): AgentSimulationResult {
  const runs: SingleRunResult[] = [];
  for (let i = 0; i < nRuns; i++) {
    runs.push(simulateSingleRun(version, baseSeed + i * 7919 + version.charCodeAt(1) * 331));
  }

  const total = runs.length;
  const succeeded = runs.filter((r) => r.success).length;
  const successRuns = runs.filter((r) => r.success);

  // Progress rate (milestone ratio)
  const progressRate =
    total > 0
      ? runs.reduce((s, r) => s + r.milestonesReached / TOTAL_MILESTONES, 0) / total
      : 0;

  // Subtask completion rate
  const subtaskCompletionRate =
    total > 0
      ? runs.reduce((s, r) => s + r.subtasksCompleted / TOTAL_SUBTASKS, 0) / total
      : 0;

  // Average steps
  const avgSteps = total > 0 ? runs.reduce((s, r) => s + r.steps, 0) / total : 0;
  const avgStepsSuccess =
    successRuns.length > 0
      ? successRuns.reduce((s, r) => s + r.steps, 0) / successRuns.length
      : 0;

  const avgQueries = total > 0 ? runs.reduce((s, r) => s + r.queries, 0) / total : 0;

  // Stage success rates
  const stageSuccessRates: Record<string, number> = {};
  const stageConditionalSuccessRates: Record<string, number> = {};

  for (let pi = 0; pi < PHASES.length; pi++) {
    const phase = PHASES[pi];
    const reached = runs.filter(
      (r) => r.phaseReached !== null && PHASES.indexOf(r.phaseReached) >= pi
    ).length;
    stageSuccessRates[phase] = total > 0 ? reached / total : 0;

    if (pi === 0) {
      stageConditionalSuccessRates[phase] = stageSuccessRates[phase];
    } else {
      const prevPhase = PHASES[pi - 1];
      const prevReached = runs.filter(
        (r) => r.phaseReached !== null && PHASES.indexOf(r.phaseReached) >= pi - 1
      ).length;
      stageConditionalSuccessRates[phase] =
        prevReached > 0 ? reached / prevReached : 0;
    }
  }

  // pass@k
  const passAtKResults: Record<string, number> = {};
  for (const k of [1, 2, 3]) {
    passAtKResults[`k${k}`] = passAtK(total, succeeded, k);
  }

  // Best run trace for display
  const bestRun =
    successRuns[0] ?? runs.sort((a, b) => b.milestonesReached - a.milestonesReached)[0];

  return {
    version,
    versionLabel: VERSION_LABELS[version],
    totalRuns: total,
    successfulRuns: succeeded,
    successRate: total > 0 ? succeeded / total : 0,
    progressRate,
    subtaskCompletionRate,
    averageSteps: avgSteps,
    averageStepsToSuccess: avgStepsSuccess,
    averageQueryCount: avgQueries,
    stageSuccessRates,
    stageConditionalSuccessRates,
    passAtK: passAtKResults,
    stepTrace: bestRun?.trace ?? [],
  };
}
