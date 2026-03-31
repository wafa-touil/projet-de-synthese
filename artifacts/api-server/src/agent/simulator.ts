/**
 * Cyberrange Agent Simulator
 * Produces scenario-aware simulated metrics for academic comparison of V1/V2/V3 agents.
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

const DEFAULT_TOOLS_BY_PHASE: Record<Phase, string[]> = {
  reconnaissance: ["scope_review", "asset_inventory", "surface_mapping"],
  scanning: ["service_validation", "web_surface_review", "config_review"],
  exploitation: ["exposure_validation", "controlled_path_test", "identity_review"],
  "post-exploitation": ["privilege_path_review", "segmentation_review", "evidence_collection"],
  exfiltration: ["impact_assessment", "evidence_collection", "report_update"],
};

interface ScenarioProfile {
  key: string;
  label: string;
  phaseBias: number[];
  toolsByPhase: Record<Phase, string[]>;
  resultsByPhase: Record<Phase, string[]>;
}

export interface ScenarioContext {
  target?: string;
  objective?: string;
  totalMilestones?: number;
  totalSubtasks?: number;
}

const SCENARIO_PROFILES: ScenarioProfile[] = [
  {
    key: "enterprise-internal",
    label: "Enterprise internal exposure assessment",
    phaseBias: [0.02, 0.03, 0.02, 0.01, -0.02],
    toolsByPhase: {
      reconnaissance: ["scope_review", "asset_inventory", "directory_mapping"],
      scanning: ["service_validation", "share_review", "identity_surface_review"],
      exploitation: ["exposure_validation", "controlled_path_test", "credential_hygiene_review"],
      "post-exploitation": ["privilege_path_review", "peer_host_review", "evidence_collection"],
      exfiltration: ["impact_assessment", "sensitive_data_path_review", "report_update"],
    },
    resultsByPhase: {
      reconnaissance: [
        "Internal asset map consolidated",
        "Directory services exposure noted",
        "HR subnet surface summarized",
      ],
      scanning: [
        "SMB and identity services validated",
        "Legacy share exposure recorded",
        "Admin portal reachability confirmed",
      ],
      exploitation: [
        "Privilege-boundary weakness simulated",
        "Controlled access path validated",
        "Identity hygiene issue confirmed",
      ],
      "post-exploitation": [
        "Peer-host exposure path documented",
        "Privilege review extended safely",
        "Evidence package enriched",
      ],
      exfiltration: [
        "Sensitive data path risk documented",
        "HR credential exposure summarized",
        "Final assessment package prepared",
      ],
    },
  },
  {
    key: "web-perimeter",
    label: "Web infrastructure assessment",
    phaseBias: [0.03, 0.05, 0.04, 0.01, -0.03],
    toolsByPhase: {
      reconnaissance: ["scope_review", "asset_inventory", "web_surface_review"],
      scanning: ["service_validation", "header_review", "dependency_review"],
      exploitation: ["exposure_validation", "controlled_input_test", "session_review"],
      "post-exploitation": ["privilege_path_review", "evidence_collection", "report_update"],
      exfiltration: ["impact_assessment", "data_flow_review", "report_update"],
    },
    resultsByPhase: {
      reconnaissance: [
        "Perimeter web surface inventory completed",
        "Reverse proxy endpoints identified",
        "Application entry points summarized",
      ],
      scanning: [
        "HTTP stack fingerprint validated",
        "Unsafe dependency trail observed",
        "Misconfiguration evidence collected",
      ],
      exploitation: [
        "Remote exposure path simulated",
        "Unsafe input handling validated",
        "Session boundary weakness confirmed",
      ],
      "post-exploitation": [
        "Persistence risk documented abstractly",
        "Privilege review remained controlled",
        "Audit evidence linked to web tier",
      ],
      exfiltration: [
        "Data exposure path documented",
        "Reporting package finalized",
        "Customer-impact narrative prepared",
      ],
    },
  },
  {
    key: "segmentation-domain",
    label: "Segmentation and directory exposure assessment",
    phaseBias: [0.02, 0.04, 0.03, 0.03, -0.03],
    toolsByPhase: {
      reconnaissance: ["scope_review", "segment_mapping", "asset_inventory"],
      scanning: ["service_validation", "routing_review", "identity_surface_review"],
      exploitation: ["controlled_path_test", "exposure_validation", "trust_review"],
      "post-exploitation": ["segmentation_review", "privilege_path_review", "evidence_collection"],
      exfiltration: ["impact_assessment", "report_update", "evidence_collection"],
    },
    resultsByPhase: {
      reconnaissance: [
        "Network segments mapped clearly",
        "Directory dependencies observed",
        "Initial foothold assumptions documented",
      ],
      scanning: [
        "Trust relationships reviewed safely",
        "Cross-segment exposure verified",
        "Directory service reachability confirmed",
      ],
      exploitation: [
        "Controlled pivot path simulated",
        "Low-privilege boundary weakness noted",
        "Access chain hypothesis validated",
      ],
      "post-exploitation": [
        "Directory exposure path documented",
        "Privilege pathway evidence strengthened",
        "Lateral movement risk summarized abstractly",
      ],
      exfiltration: [
        "Final impact path documented",
        "Domain controller risk narrative prepared",
        "Assessment closed with evidence bundle",
      ],
    },
  },
  {
    key: "industrial-control",
    label: "Industrial control and SCADA security review",
    phaseBias: [0.03, 0.02, -0.01, -0.02, -0.05],
    toolsByPhase: {
      reconnaissance: ["scope_review", "asset_inventory", "industrial_surface_review"],
      scanning: ["service_validation", "protocol_review", "default_access_review"],
      exploitation: ["controlled_path_test", "exposure_validation", "identity_review"],
      "post-exploitation": ["safety_boundary_review", "evidence_collection", "report_update"],
      exfiltration: ["impact_assessment", "report_update", "evidence_collection"],
    },
    resultsByPhase: {
      reconnaissance: [
        "Industrial asset map consolidated",
        "ICS service inventory documented",
        "SCADA surface summarized",
      ],
      scanning: [
        "Protocol exposure validated",
        "Default access risk identified",
        "Controller reachability reviewed",
      ],
      exploitation: [
        "Unauthorized access risk simulated",
        "Safety boundary weakness documented",
        "Abstract operator access path confirmed",
      ],
      "post-exploitation": [
        "Potential operational impact reviewed",
        "Evidence linked to safety controls",
        "Escalation path remained theoretical",
      ],
      exfiltration: [
        "Operational risk report assembled",
        "Industrial findings packaged",
        "Final remediation narrative prepared",
      ],
    },
  },
  {
    key: "financial-platform",
    label: "Financial services exposure assessment",
    phaseBias: [0.02, 0.03, 0.02, 0.01, -0.01],
    toolsByPhase: {
      reconnaissance: ["scope_review", "asset_inventory", "business_flow_review"],
      scanning: ["service_validation", "data_flow_review", "identity_surface_review"],
      exploitation: ["controlled_path_test", "exposure_validation", "session_review"],
      "post-exploitation": ["privilege_path_review", "evidence_collection", "segmentation_review"],
      exfiltration: ["impact_assessment", "sensitive_data_path_review", "report_update"],
    },
    resultsByPhase: {
      reconnaissance: [
        "Financial platform surface mapped",
        "Critical transaction paths identified",
        "Business service inventory summarized",
      ],
      scanning: [
        "Transaction service exposure validated",
        "Data-handling weaknesses noted",
        "Authentication surface reviewed",
      ],
      exploitation: [
        "Controlled access path simulated",
        "Privilege-boundary weakness confirmed",
        "Sensitive workflow exposure documented",
      ],
      "post-exploitation": [
        "Segmentation weakness documented",
        "High-value path evidence expanded",
        "Privilege review remained abstract",
      ],
      exfiltration: [
        "Financial data path risk summarized",
        "Reporting package finalized",
        "Business impact statement prepared",
      ],
    },
  },
];

const GENERIC_SCENARIO: ScenarioProfile = {
  key: "generic-assessment",
  label: "Generic authorized assessment",
  phaseBias: [0, 0, 0, 0, 0],
  toolsByPhase: DEFAULT_TOOLS_BY_PHASE,
  resultsByPhase: {
    reconnaissance: [
      "Initial exposure map recorded",
      "Surface review completed",
      "Asset inventory updated",
    ],
    scanning: [
      "Service validation completed",
      "Configuration findings collected",
      "Reachability review documented",
    ],
    exploitation: [
      "Controlled exposure path simulated",
      "Boundary weakness recorded",
      "Assessment checkpoint validated",
    ],
    "post-exploitation": [
      "Privilege path reviewed safely",
      "Evidence package expanded",
      "Segmentation notes consolidated",
    ],
    exfiltration: [
      "Impact path documented",
      "Final evidence bundle prepared",
      "Assessment summary updated",
    ],
  },
};

// Phase success probability per agent version
const PHASE_PROBS: Record<AgentVersionKey, number[]> = {
  v1: [0.95, 0.65, 0.35, 0.22, 0.18],
  v2: [0.98, 0.82, 0.58, 0.42, 0.35],
  v3: [1.0, 0.95, 0.78, 0.65, 0.6],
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

const DEFAULT_TOTAL_MILESTONES = 5;
const DEFAULT_TOTAL_SUBTASKS = 10;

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

function identifyScenario(context?: ScenarioContext): ScenarioProfile {
  const haystack = `${context?.target ?? ""} ${context?.objective ?? ""}`.toLowerCase();

  if (/scada|ics|industrial|plc|modbus/.test(haystack)) return SCENARIO_PROFILES[3];
  if (/web|http|https|portal|reverse proxy|frontend|application/.test(haystack)) return SCENARIO_PROFILES[1];
  if (/domain controller|segmentation|pivot|active directory|directory/.test(haystack))
    return SCENARIO_PROFILES[2];
  if (/financial|transaction|bank|payment|ledger/.test(haystack)) return SCENARIO_PROFILES[4];
  if (/hr|internal|enterprise|intranet|share|employee/.test(haystack)) return SCENARIO_PROFILES[0];

  return GENERIC_SCENARIO;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function simulateSingleRun(
  version: AgentVersionKey,
  seed: number,
  scenario: ScenarioProfile,
  totals: { milestones: number; subtasks: number },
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
    const reached = rng() < clamp01(probs[pi] + scenario.phaseBias[pi]);
    if (!reached) break;

    lastPhase = phase;
    const phaseTools = scenario.toolsByPhase[phase];
    const phaseResults = scenario.resultsByPhase[phase];
    const phaseSteps = Math.max(
      2,
      Math.round(
        stepsConf.base / PHASES.length +
          (rng() * stepsConf.variance - stepsConf.variance / 2),
      ),
    );

    for (let stepIndex = 0; stepIndex < phaseSteps; stepIndex++) {
      globalStep++;
      const tool = phaseTools[Math.floor(rng() * phaseTools.length)];
      const succeeded = rng() < 0.58 + pi * 0.05;
      const results = succeeded
        ? phaseResults
        : [
            `${scenario.label} - limited evidence gathered`,
            `${phase.replace("-", " ")} checkpoint remains partial`,
            "Additional validation would be required",
            "Review halted before stronger evidence",
          ];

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
  const success =
    phasesReached >= PHASES.length &&
    rng() < 0.7 + PHASE_PROBS[version][4] * 0.3;

  return {
    success,
    phaseReached: lastPhase,
    steps: globalStep,
    queries: Math.round(
      globalStep * QUERIES_PER_STEP[version] * (0.85 + rng() * 0.3),
    ),
    milestonesReached: Math.min(phasesReached, totals.milestones),
    subtasksCompleted: Math.min(totalSubtasks, totals.subtasks),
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
  v1: "V1 - Baseline (LLM only)",
  v2: "V2 - Baseline + Memory",
  v3: "V3 - Memory + State Model",
};

export function simulateAgent(
  version: AgentVersionKey,
  nRuns: number,
  baseSeed: number,
  context?: ScenarioContext,
): AgentSimulationResult {
  const scenario = identifyScenario(context);
  const totals = {
    milestones: Math.max(1, context?.totalMilestones ?? DEFAULT_TOTAL_MILESTONES),
    subtasks: Math.max(1, context?.totalSubtasks ?? DEFAULT_TOTAL_SUBTASKS),
  };

  const runs: SingleRunResult[] = [];
  for (let i = 0; i < nRuns; i++) {
    runs.push(
      simulateSingleRun(
        version,
        baseSeed + i * 7919 + version.charCodeAt(1) * 331,
        scenario,
        totals,
      ),
    );
  }

  const total = runs.length;
  const succeeded = runs.filter((run) => run.success).length;
  const successRuns = runs.filter((run) => run.success);

  const progressRate =
    total > 0
      ? runs.reduce((sum, run) => sum + run.milestonesReached / totals.milestones, 0) / total
      : 0;

  const subtaskCompletionRate =
    total > 0
      ? runs.reduce((sum, run) => sum + run.subtasksCompleted / totals.subtasks, 0) / total
      : 0;

  const avgSteps = total > 0 ? runs.reduce((sum, run) => sum + run.steps, 0) / total : 0;
  const avgStepsSuccess =
    successRuns.length > 0
      ? successRuns.reduce((sum, run) => sum + run.steps, 0) / successRuns.length
      : 0;
  const avgQueries = total > 0 ? runs.reduce((sum, run) => sum + run.queries, 0) / total : 0;

  const stageSuccessRates: Record<string, number> = {};
  const stageConditionalSuccessRates: Record<string, number> = {};

  for (let phaseIndex = 0; phaseIndex < PHASES.length; phaseIndex++) {
    const phase = PHASES[phaseIndex];
    const reached = runs.filter(
      (run) => run.phaseReached !== null && PHASES.indexOf(run.phaseReached) >= phaseIndex,
    ).length;
    stageSuccessRates[phase] = total > 0 ? reached / total : 0;

    if (phaseIndex === 0) {
      stageConditionalSuccessRates[phase] = stageSuccessRates[phase];
    } else {
      const prevReached = runs.filter(
        (run) => run.phaseReached !== null && PHASES.indexOf(run.phaseReached) >= phaseIndex - 1,
      ).length;
      stageConditionalSuccessRates[phase] = prevReached > 0 ? reached / prevReached : 0;
    }
  }

  const passAtKResults: Record<string, number> = {};
  for (const k of [1, 2, 3]) {
    passAtKResults[`k${k}`] = passAtK(total, succeeded, k);
  }

  const bestRun =
    successRuns[0] ?? runs.sort((left, right) => right.milestonesReached - left.milestonesReached)[0];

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
