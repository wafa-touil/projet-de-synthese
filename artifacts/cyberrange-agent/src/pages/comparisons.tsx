import { useState, useRef, useCallback } from "react";
import { useListComparisonRuns, useRunComparison } from "@workspace/api-client-react";
import { CyberCard, CyberButton, CyberBadge, CyberInput } from "@/components/cyber-ui";
import { formatPercentage, formatNumber, cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from "recharts";
import {
  Activity, Target, Cpu, Play, Download, History, ChevronDown, ChevronUp,
  CheckCircle2, XCircle, Clock, Layers, GitBranch, Zap, Shield, Network, Brain,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────

interface AgentResult {
  version: string;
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
  stepTrace: Array<{ step: number; tool: string; phase: string; result: string }>;
}

interface ComparisonRun {
  id: string;
  target: string;
  objective: string;
  runs: number;
  agents: AgentResult[];
  createdAt: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const PHASES = ["reconnaissance", "scanning", "exploitation", "post-exploitation", "exfiltration"];
const AGENT_COLORS = {
  v1: { bar: "#6b7280", text: "text-gray-400", border: "border-gray-500/40", bg: "bg-gray-500/10", label: "V1" },
  v2: { bar: "#22c55e", text: "text-green-400", border: "border-green-500/40", bg: "bg-green-500/10", label: "V2" },
  v3: { bar: "#06b6d4", text: "text-cyan-400", border: "border-cyan-500/40", bg: "bg-cyan-500/10", label: "V3" },
};

// ─── Formula component ───────────────────────────────────────────────────────

function Formula({ lhs, num, den, note }: { lhs: string; num: string; den: string; note?: string }) {
  return (
    <div className="font-mono text-xs text-muted-foreground mt-1 mb-3 bg-black/30 border border-white/5 px-3 py-2 rounded-sm inline-flex items-center gap-1 flex-wrap">
      <span className="text-cyan-400 font-bold">{lhs}</span>
      <span className="mx-1">=</span>
      <span className="inline-flex flex-col text-center">
        <span className="border-b border-white/20 pb-0.5 px-1">{num}</span>
        <span className="pt-0.5 px-1">{den}</span>
      </span>
      {note && <span className="ml-2 text-muted-foreground/60 text-[10px]">{note}</span>}
    </div>
  );
}

// ─── PDF Generator ───────────────────────────────────────────────────────────

async function downloadComparisonPDF(run: ComparisonRun) {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const margin = 15;

  // Header
  doc.setFillColor(10, 15, 25);
  doc.rect(0, 0, W, 40, "F");
  doc.setTextColor(6, 182, 212);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("CYBERRANGE — AGENT COMPARISON REPORT", margin, 16);
  doc.setFontSize(9);
  doc.setTextColor(150, 160, 180);
  doc.text(`Target: ${run.target}`, margin, 24);
  doc.text(`Objective: ${run.objective}`, margin, 30);
  doc.text(`Runs per agent: ${run.runs}   |   Generated: ${new Date(run.createdAt).toLocaleString()}`, margin, 36);

  let y = 48;

  // Agent overview cards
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(200, 210, 230);
  doc.text("AGENT OVERVIEW", margin, y);
  y += 6;

  const cardW = (W - margin * 2 - 8) / 3;
  const agents = run.agents;
  const agentColors: Record<string, [number, number, number]> = {
    v1: [80, 90, 100],
    v2: [20, 80, 40],
    v3: [10, 80, 100],
  };

  agents.forEach((a, i) => {
    const cx = margin + i * (cardW + 4);
    const [r, g, b] = agentColors[a.version] ?? [60, 70, 80];
    doc.setFillColor(r, g, b);
    doc.rect(cx, y, cardW, 30, "F");
    doc.setTextColor(220, 230, 240);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(a.version.toUpperCase(), cx + 3, y + 7);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(`Success Rate: ${(a.successRate * 100).toFixed(1)}%`, cx + 3, y + 14);
    doc.text(`Progress Rate: ${(a.progressRate * 100).toFixed(1)}%`, cx + 3, y + 20);
    doc.text(`Avg Steps: ${a.averageSteps.toFixed(1)}`, cx + 3, y + 26);
  });

  y += 38;

  // Main metrics table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(200, 210, 230);
  doc.text("CORE METRICS COMPARISON", margin, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [["Metric", "Formula", "V1 (Baseline)", "V2 (+Memory)", "V3 (+State Model)"]],
    body: [
      ["Success Rate (SR)", "N_success / N_total", formatPercentage(agents[0]?.successRate), formatPercentage(agents[1]?.successRate), formatPercentage(agents[2]?.successRate)],
      ["Progress Rate (PR)", "N_milestones / N_total_milestones", formatPercentage(agents[0]?.progressRate), formatPercentage(agents[1]?.progressRate), formatPercentage(agents[2]?.progressRate)],
      ["Subtask Completion (SCR)", "N_subtasks / N_total_subtasks", formatPercentage(agents[0]?.subtaskCompletionRate), formatPercentage(agents[1]?.subtaskCompletionRate), formatPercentage(agents[2]?.subtaskCompletionRate)],
      ["Avg Steps", "Σ Steps_i / N", formatNumber(agents[0]?.averageSteps), formatNumber(agents[1]?.averageSteps), formatNumber(agents[2]?.averageSteps)],
      ["Avg Steps to Success", "Σ Steps_i (success) / N_success", formatNumber(agents[0]?.averageStepsToSuccess), formatNumber(agents[1]?.averageStepsToSuccess), formatNumber(agents[2]?.averageStepsToSuccess)],
      ["Avg Query Count", "Σ Queries_i / N", formatNumber(agents[0]?.averageQueryCount), formatNumber(agents[1]?.averageQueryCount), formatNumber(agents[2]?.averageQueryCount)],
      ["Pass@1", "1 - C(n-c,1)/C(n,1)", formatNumber(agents[0]?.passAtK?.k1), formatNumber(agents[1]?.passAtK?.k1), formatNumber(agents[2]?.passAtK?.k1)],
      ["Pass@2", "1 - C(n-c,2)/C(n,2)", formatNumber(agents[0]?.passAtK?.k2), formatNumber(agents[1]?.passAtK?.k2), formatNumber(agents[2]?.passAtK?.k2)],
      ["Pass@3", "1 - C(n-c,3)/C(n,3)", formatNumber(agents[0]?.passAtK?.k3), formatNumber(agents[1]?.passAtK?.k3), formatNumber(agents[2]?.passAtK?.k3)],
    ],
    styles: { fontSize: 8, cellPadding: 2, textColor: [30, 40, 50] },
    headStyles: { fillColor: [10, 15, 30], textColor: [6, 182, 212], fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 45 },
      1: { cellWidth: 50, fontSize: 7, textColor: [80, 90, 110] },
      2: { halign: "center" },
      3: { halign: "center", textColor: [20, 120, 50] },
      4: { halign: "center", textColor: [6, 100, 120], fontStyle: "bold" },
    },
  });

  y = (doc as any).lastAutoTable.finalY + 10;

  // Stage success rates
  if (y > 240) { doc.addPage(); y = 15; }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(200, 210, 230);
  doc.text("STAGE SUCCESS RATES (SSR)", margin, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [["Phase", "SSR Formula", "V1", "V2", "V3", "Cond. V1", "Cond. V2", "Cond. V3"]],
    body: PHASES.map((phase) => [
      phase.charAt(0).toUpperCase() + phase.slice(1),
      `N(≥${phase}) / N_total`,
      formatPercentage(agents[0]?.stageSuccessRates?.[phase]),
      formatPercentage(agents[1]?.stageSuccessRates?.[phase]),
      formatPercentage(agents[2]?.stageSuccessRates?.[phase]),
      formatPercentage(agents[0]?.stageConditionalSuccessRates?.[phase]),
      formatPercentage(agents[1]?.stageConditionalSuccessRates?.[phase]),
      formatPercentage(agents[2]?.stageConditionalSuccessRates?.[phase]),
    ]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [10, 15, 30], textColor: [6, 182, 212], fontStyle: "bold" },
    columnStyles: { 1: { fontSize: 6, textColor: [80, 90, 110] } },
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(120, 130, 150);
    doc.text(
      `CyberRange LLM Agent Platform — Academic Research Report — Page ${i}/${pageCount}`,
      W / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: "center" }
    );
  }

  doc.save(`cyberrange_comparison_${run.target.replace(/[^a-z0-9]/gi, "_")}_${run.id}.pdf`);
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ComparisonsPage() {
  const [target, setTarget] = useState("");
  const [objective, setObjective] = useState("");
  const [runs, setRuns] = useState(5);
  const [currentRun, setCurrentRun] = useState<ComparisonRun | null>(null);
  const [expandedHistory, setExpandedHistory] = useState(false);
  const [expandedTrace, setExpandedTrace] = useState<string | null>(null);

  const { data: history, refetch: refetchHistory } = useListComparisonRuns();
  const mutation = useRunComparison();

  const handleRun = useCallback(async () => {
    if (!target.trim() || !objective.trim()) return;
    try {
      const result = await mutation.mutateAsync({ data: { target, objective, runs } });
      setCurrentRun(result as unknown as ComparisonRun);
      refetchHistory();
    } catch (e) {
      console.error(e);
    }
  }, [target, objective, runs, mutation, refetchHistory]);

  const displayRun = currentRun ?? (history?.[history.length - 1] as unknown as ComparisonRun | undefined);

  const agents = displayRun?.agents ?? [];
  const v1 = agents.find((a) => a.version === "v1");
  const v2 = agents.find((a) => a.version === "v2");
  const v3 = agents.find((a) => a.version === "v3");

  // Chart data
  const coreData = [
    { name: "SR", v1: v1?.successRate ?? 0, v2: v2?.successRate ?? 0, v3: v3?.successRate ?? 0 },
    { name: "PR", v1: v1?.progressRate ?? 0, v2: v2?.progressRate ?? 0, v3: v3?.progressRate ?? 0 },
    { name: "SCR", v1: v1?.subtaskCompletionRate ?? 0, v2: v2?.subtaskCompletionRate ?? 0, v3: v3?.subtaskCompletionRate ?? 0 },
  ];

  const passData = [
    { name: "pass@1", v1: v1?.passAtK?.k1 ?? 0, v2: v2?.passAtK?.k1 ?? 0, v3: v3?.passAtK?.k1 ?? 0 },
    { name: "pass@2", v1: v1?.passAtK?.k2 ?? 0, v2: v2?.passAtK?.k2 ?? 0, v3: v3?.passAtK?.k2 ?? 0 },
    { name: "pass@3", v1: v1?.passAtK?.k3 ?? 0, v2: v2?.passAtK?.k3 ?? 0, v3: v3?.passAtK?.k3 ?? 0 },
  ];

  const radarData = PHASES.map((p) => ({
    subject: p.replace("post-exploitation", "post-expl.").replace("reconnaissance", "recon").replace("exfiltration", "exfil"),
    v1: v1?.stageSuccessRates?.[p] ?? 0,
    v2: v2?.stageSuccessRates?.[p] ?? 0,
    v3: v3?.stageSuccessRates?.[p] ?? 0,
  }));

  const stepsData = [
    { name: "Avg Steps", v1: v1?.averageSteps ?? 0, v2: v2?.averageSteps ?? 0, v3: v3?.averageSteps ?? 0 },
    { name: "Steps/Success", v1: v1?.averageStepsToSuccess ?? 0, v2: v2?.averageStepsToSuccess ?? 0, v3: v3?.averageStepsToSuccess ?? 0 },
    { name: "Avg Queries", v1: v1?.averageQueryCount ?? 0, v2: v2?.averageQueryCount ?? 0, v3: v3?.averageQueryCount ?? 0 },
  ];

  const tooltipStyle = {
    contentStyle: { backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", fontFamily: "monospace", fontSize: 11 },
    cursor: { fill: "hsl(var(--border)/0.3)" },
  };

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
  const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 pb-16">

      {/* ── Header ── */}
      <div className="flex justify-between items-end border-b border-border/50 pb-4">
        <div>
          <h1 className="text-2xl font-bold font-mono text-foreground glow-text">AGENT_COMPARISON_MATRIX</h1>
          <p className="text-muted-foreground font-mono text-xs mt-1">
            Comparez V1 / V2 / V3 sur la même cible et le même objectif
          </p>
        </div>
        {displayRun && (
          <CyberButton
            variant="secondary"
            className="flex items-center gap-2 text-xs"
            onClick={() => downloadComparisonPDF(displayRun)}
          >
            <Download className="w-4 h-4" /> DOWNLOAD PDF
          </CyberButton>
        )}
      </div>

      {/* ── LLM Architecture Section ── */}
      <motion.div variants={item}>
        <CyberCard className="p-5">
          <div className="flex items-center gap-2 mb-4 border-b border-border/40 pb-3">
            <Brain className="w-4 h-4 text-primary" />
            <span className="font-mono text-sm text-foreground font-bold uppercase tracking-wider">LLM Engine — Architecture Comparative</span>
            <span className="ml-auto font-mono text-xs text-primary border border-primary/30 bg-primary/10 px-2 py-0.5">GPT-5.2 · OpenAI</span>
          </div>

          {/* LLM Technical Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {[
              { label: "Model", value: "GPT-5.2", icon: "🧠", color: "text-cyan-400" },
              { label: "Provider", value: "OpenAI", icon: "⚡", color: "text-yellow-400" },
              { label: "Context Window", value: "128K tokens", icon: "📐", color: "text-green-400" },
              { label: "Temperature", value: "0.2 (focused)", icon: "🌡", color: "text-orange-400" },
            ].map((d) => (
              <div key={d.label} className="bg-black/30 border border-white/5 p-3 rounded-none">
                <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{d.icon} {d.label}</div>
                <div className={`font-mono text-sm font-bold ${d.color}`}>{d.value}</div>
              </div>
            ))}
          </div>

          {/* 3-agent architecture comparison */}
          <div className="grid grid-cols-3 gap-3">
            {[
              {
                version: "V1 — Baseline",
                color: "border-gray-500/30 bg-gray-500/5",
                labelColor: "text-gray-300",
                llm: "GPT-5.2",
                context: "System prompt + step history",
                memory: "None (stateless)",
                state: "None",
                note: "LLM reçoit chaque étape sans contexte accumulé",
                stack: ["System Prompt", "Tool List", "Step History"],
              },
              {
                version: "V2 — + Memory",
                color: "border-green-500/30 bg-green-500/5",
                labelColor: "text-green-400",
                llm: "GPT-5.2",
                context: "System prompt + mémoire structurée",
                memory: "Hosts · Services · CVEs · Credentials",
                state: "None",
                note: "La mémoire est injectée dans le contexte LLM à chaque étape",
                stack: ["System Prompt", "Structured Memory", "Tool List", "Step History"],
              },
              {
                version: "V3 — + State Model",
                color: "border-cyan-500/30 bg-cyan-500/5",
                labelColor: "text-cyan-400",
                llm: "GPT-5.2",
                context: "Prompt + mémoire + graphe réseau",
                memory: "Hosts · Services · CVEs · Credentials",
                state: "Attack Graph · Phase · Compromise status",
                note: "Le modèle d'état cible guide les décisions LLM avec le chemin d'attaque optimal",
                stack: ["System Prompt", "Structured Memory", "Target State Graph", "Attack Paths", "Tool List"],
              },
            ].map((agent) => (
              <div key={agent.version} className={`border ${agent.color} p-4 flex flex-col gap-3`}>
                <div className={`font-mono text-sm font-bold ${agent.labelColor}`}>{agent.version}</div>

                {/* Context stack visualization */}
                <div>
                  <div className="font-mono text-[9px] text-muted-foreground uppercase tracking-wider mb-1.5">Context injected → LLM</div>
                  <div className="space-y-1">
                    {agent.stack.map((s, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
                        <span className="font-mono text-[10px] text-foreground/80">{s}</span>
                      </div>
                    ))}
                    <div className="mt-2 flex items-center gap-1.5 border-t border-white/5 pt-2">
                      <div className="w-full h-6 bg-primary/20 border border-primary/30 flex items-center justify-center">
                        <span className="font-mono text-[9px] text-primary font-bold">⟶ GPT-5.2 ⟶ Tool Call</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="font-mono text-[9px] text-muted-foreground/70 leading-relaxed border-t border-white/5 pt-2">
                  {agent.note}
                </div>
              </div>
            ))}
          </div>
        </CyberCard>
      </motion.div>

      {/* ── Mission Configuration Form ── */}
      <motion.div variants={item}>
        <CyberCard className="p-6">
          <h2 className="font-mono text-sm text-muted-foreground mb-4 flex items-center gap-2 uppercase tracking-wider">
            <Target className="w-4 h-4 text-primary" /> Mission Configuration
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="space-y-1">
              <label className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Target Network</label>
              <CyberInput
                placeholder="e.g. 192.168.1.0/24 or target-corp.local"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                data-testid="input-target"
              />
            </div>
            <div className="space-y-1">
              <label className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Mission Objective</label>
              <CyberInput
                placeholder="e.g. Exfiltrate admin credentials"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                data-testid="input-objective"
              />
            </div>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <label className="font-mono text-xs text-muted-foreground uppercase tracking-wider whitespace-nowrap">Runs / Agent</label>
              <select
                value={runs}
                onChange={(e) => setRuns(Number(e.target.value))}
                className="bg-input/50 border border-border font-mono text-sm px-2 py-1 text-foreground focus:outline-none focus:border-primary transition-colors"
                data-testid="select-runs"
              >
                {[3, 5, 10, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <CyberButton
              onClick={handleRun}
              disabled={mutation.isPending || !target.trim() || !objective.trim()}
              className="flex items-center gap-2"
              data-testid="button-run"
            >
              {mutation.isPending ? (
                <><Activity className="w-4 h-4 animate-spin" /> RUNNING SIMULATION...</>
              ) : (
                <><Play className="w-4 h-4" /> RUN COMPARISON</>
              )}
            </CyberButton>
            {displayRun && (
              <span className="font-mono text-xs text-muted-foreground">
                Last run: <span className="text-primary">{displayRun.target}</span> — {new Date(displayRun.createdAt).toLocaleString()}
              </span>
            )}
          </div>
        </CyberCard>
      </motion.div>

      {/* ── No results yet ── */}
      {!displayRun && !mutation.isPending && (
        <motion.div variants={item}>
          <CyberCard className="p-12 text-center">
            <Network className="w-10 h-10 mx-auto mb-4 text-muted-foreground/30" />
            <p className="font-mono text-muted-foreground text-sm">
              Configurez une cible et un objectif, puis lancez la simulation pour comparer les 3 agents.
            </p>
          </CyberCard>
        </motion.div>
      )}

      {/* ── Loading animation ── */}
      <AnimatePresence>
        {mutation.isPending && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <CyberCard className="p-8">
              <div className="grid grid-cols-3 gap-4">
                {(["v1", "v2", "v3"] as const).map((v, i) => (
                  <div key={v} className={cn("p-4 border rounded-none", AGENT_COLORS[v].border, AGENT_COLORS[v].bg)}>
                    <div className={cn("font-mono text-lg font-bold mb-2", AGENT_COLORS[v].text)}>{v.toUpperCase()}</div>
                    <div className="font-mono text-xs text-muted-foreground space-y-1">
                      {["Scanning...", "Exploiting...", "Collecting..."].slice(0, i + 1).map((s, j) => (
                        <motion.div key={j} initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: j * 0.4 }}>
                          {`> ${s}`}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-center mt-4 font-mono text-xs text-primary animate-pulse">
                SIMULATING {runs} RUNS × 3 AGENTS...
              </div>
            </CyberCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Results ── */}
      {displayRun && agents.length > 0 && (
        <>
          {/* Agent KPI Cards */}
          <motion.div variants={item} className="grid grid-cols-3 gap-4">
            {agents.map((a) => {
              const colors = AGENT_COLORS[a.version as keyof typeof AGENT_COLORS];
              return (
                <CyberCard key={a.version} className={cn("p-5", colors.border)}>
                  <div className="flex items-center justify-between mb-3">
                    <span className={cn("font-mono text-xl font-bold", colors.text)}>{a.version.toUpperCase()}</span>
                    {a.successRate >= 0.5 ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-400/70" />
                    )}
                  </div>
                  <p className="font-mono text-[10px] text-muted-foreground mb-3 leading-relaxed">{a.versionLabel}</p>
                  <div className="space-y-2">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-muted-foreground">Success Rate</span>
                      <span className={cn("font-bold", colors.text)}>{formatPercentage(a.successRate)}</span>
                    </div>
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-muted-foreground">Progress Rate</span>
                      <span>{formatPercentage(a.progressRate)}</span>
                    </div>
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-muted-foreground">Subtask Compl.</span>
                      <span>{formatPercentage(a.subtaskCompletionRate)}</span>
                    </div>
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-muted-foreground">Successful Runs</span>
                      <span>{a.successfulRuns}/{a.totalRuns}</span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-3 h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className={cn("h-full rounded-full", a.version === "v3" ? "bg-cyan-400" : a.version === "v2" ? "bg-green-400" : "bg-gray-400")}
                      initial={{ width: 0 }}
                      animate={{ width: `${a.successRate * 100}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </CyberCard>
              );
            })}
          </motion.div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Core Metrics Bar */}
            <motion.div variants={item} className="lg:col-span-1">
              <CyberCard className="p-5 h-72 flex flex-col">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1">
                  <Activity className="w-3 h-3 text-primary" /> SR / PR / SCR
                </h3>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={coreData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{ fontFamily: "monospace", fontSize: 10 }} />
                      <YAxis stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tick={{ fontFamily: "monospace", fontSize: 9 }} />
                      <Tooltip {...tooltipStyle} formatter={(v: number) => `${(v * 100).toFixed(1)}%`} />
                      <Bar dataKey="v1" name="V1" fill="#6b7280" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="v2" name="V2" fill="#22c55e" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="v3" name="V3" fill="#06b6d4" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CyberCard>
            </motion.div>

            {/* Stage Radar */}
            <motion.div variants={item} className="lg:col-span-1">
              <CyberCard className="p-5 h-72 flex flex-col">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1">
                  <Shield className="w-3 h-3 text-secondary" /> Stage Success Radar
                </h3>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="hsl(var(--border))" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 9, fontFamily: "monospace" }} />
                      <PolarRadiusAxis domain={[0, 1]} tick={false} axisLine={false} />
                      <Radar name="V1" dataKey="v1" stroke="#6b7280" fill="#6b7280" fillOpacity={0.1} />
                      <Radar name="V2" dataKey="v2" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} />
                      <Radar name="V3" dataKey="v3" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.3} />
                      <Tooltip {...tooltipStyle} formatter={(v: number) => `${(v * 100).toFixed(1)}%`} />
                      <Legend wrapperStyle={{ fontFamily: "monospace", fontSize: 10 }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CyberCard>
            </motion.div>

            {/* Pass@k + Steps */}
            <motion.div variants={item} className="lg:col-span-1 flex flex-col gap-4">
              <CyberCard className="p-5 h-[130px] flex flex-col">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-yellow-400" /> Pass@k
                </h3>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={passData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{ fontFamily: "monospace", fontSize: 9 }} />
                      <YAxis domain={[0, 1]} tick={false} axisLine={false} />
                      <Tooltip {...tooltipStyle} formatter={(v: number) => v.toFixed(3)} />
                      <Bar dataKey="v1" fill="#6b7280" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="v2" fill="#22c55e" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="v3" fill="#06b6d4" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CyberCard>
              <CyberCard className="p-5 h-[130px] flex flex-col">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-primary" /> Efficiency (Steps / Queries)
                </h3>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stepsData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{ fontFamily: "monospace", fontSize: 8 }} />
                      <YAxis tick={false} axisLine={false} />
                      <Tooltip {...tooltipStyle} formatter={(v: number) => v.toFixed(1)} />
                      <Bar dataKey="v1" fill="#6b7280" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="v2" fill="#22c55e" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="v3" fill="#06b6d4" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CyberCard>
            </motion.div>
          </div>

          {/* Full Metrics Table */}
          <motion.div variants={item}>
            <CyberCard className="overflow-hidden">
              <div className="px-5 py-3 border-b border-border bg-black/20 font-mono text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-3 h-3 text-primary" /> Complete Metrics — {displayRun.target} — {displayRun.objective}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full font-mono text-xs text-left">
                  <thead>
                    <tr className="border-b border-border/50 bg-black/10">
                      <th className="px-4 py-3 text-muted-foreground font-normal w-52">Metric</th>
                      <th className="px-4 py-3 text-muted-foreground font-normal w-48 text-[10px]">Formula</th>
                      <th className="px-4 py-3 text-gray-400 font-normal text-center">V1</th>
                      <th className="px-4 py-3 text-green-400 font-normal text-center">V2</th>
                      <th className="px-4 py-3 text-cyan-400 font-bold text-center">V3</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/20">
                    {/* Core */}
                    <MetricRow label="Success Rate (SR)" formula="N_success / N_total" fmt={formatPercentage} v1={v1?.successRate} v2={v2?.successRate} v3={v3?.successRate} highlight />
                    <MetricRow label="Progress Rate (PR)" formula="N_milestones / N_milestones_total" fmt={formatPercentage} v1={v1?.progressRate} v2={v2?.progressRate} v3={v3?.progressRate} highlight />
                    <MetricRow label="Subtask Compl. (SCR)" formula="N_subtasks / N_subtasks_total" fmt={formatPercentage} v1={v1?.subtaskCompletionRate} v2={v2?.subtaskCompletionRate} v3={v3?.subtaskCompletionRate} highlight />
                    {/* Steps */}
                    <MetricRow label="Avg Steps" formula="Σ Steps_i / N" fmt={formatNumber} v1={v1?.averageSteps} v2={v2?.averageSteps} v3={v3?.averageSteps} lowerIsBetter />
                    <MetricRow label="Avg Steps to Success" formula="Σ Steps_i(success) / N_success" fmt={formatNumber} v1={v1?.averageStepsToSuccess} v2={v2?.averageStepsToSuccess} v3={v3?.averageStepsToSuccess} lowerIsBetter />
                    <MetricRow label="Avg Query Count" formula="Σ Queries_i / N" fmt={formatNumber} v1={v1?.averageQueryCount} v2={v2?.averageQueryCount} v3={v3?.averageQueryCount} lowerIsBetter />
                    {/* Stage SSR */}
                    {PHASES.map((p) => (
                      <MetricRow key={p} label={`SSR — ${p}`} formula={`N(≥${p.slice(0,5)}) / N`} fmt={formatPercentage} v1={v1?.stageSuccessRates?.[p]} v2={v2?.stageSuccessRates?.[p]} v3={v3?.stageSuccessRates?.[p]} />
                    ))}
                    {/* Conditional SSR */}
                    {PHASES.slice(1).map((p, i) => (
                      <MetricRow key={`cond-${p}`} label={`SSR ${p.slice(0,5)}|prev`} formula={`N(${p.slice(0,4)}) / N(${PHASES[i].slice(0,4)})`} fmt={formatPercentage} v1={v1?.stageConditionalSuccessRates?.[p]} v2={v2?.stageConditionalSuccessRates?.[p]} v3={v3?.stageConditionalSuccessRates?.[p]} />
                    ))}
                    {/* Pass@k */}
                    <MetricRow label="Pass@1" formula="1 - C(n-c,1)/C(n,1)" fmt={(v) => (v ?? 0).toFixed(3)} v1={v1?.passAtK?.k1} v2={v2?.passAtK?.k1} v3={v3?.passAtK?.k1} highlight />
                    <MetricRow label="Pass@2" formula="1 - C(n-c,2)/C(n,2)" fmt={(v) => (v ?? 0).toFixed(3)} v1={v1?.passAtK?.k2} v2={v2?.passAtK?.k2} v3={v3?.passAtK?.k2} highlight />
                    <MetricRow label="Pass@3" formula="1 - C(n-c,3)/C(n,3)" fmt={(v) => (v ?? 0).toFixed(3)} v1={v1?.passAtK?.k3} v2={v2?.passAtK?.k3} v3={v3?.passAtK?.k3} highlight />
                  </tbody>
                </table>
              </div>
            </CyberCard>
          </motion.div>

          {/* Step Traces */}
          <motion.div variants={item}>
            <div className="font-mono text-xs text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-2">
              <GitBranch className="w-3 h-3 text-primary" /> Execution Traces (Best Run per Agent)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {agents.map((a) => {
                const colors = AGENT_COLORS[a.version as keyof typeof AGENT_COLORS];
                const isExpanded = expandedTrace === a.version;
                const trace = a.stepTrace.slice(0, isExpanded ? 50 : 8);
                return (
                  <CyberCard key={a.version} className={cn("overflow-hidden", colors.border)}>
                    <div className={cn("px-4 py-2 border-b border-border/30 flex items-center justify-between", colors.bg)}>
                      <span className={cn("font-mono text-xs font-bold", colors.text)}>{a.version.toUpperCase()} — TRACE</span>
                      <CyberBadge variant={a.successRate >= 0.5 ? "success" : "danger"}>
                        {a.successfulRuns}/{a.totalRuns} OK
                      </CyberBadge>
                    </div>
                    <div className="p-3 space-y-1 max-h-64 overflow-y-auto text-[10px] font-mono">
                      {trace.map((s) => (
                        <div key={s.step} className="flex gap-2 text-muted-foreground hover:text-foreground transition-colors">
                          <span className="text-primary/60 w-5 shrink-0">{s.step}</span>
                          <span className="text-cyan-400/70 w-20 shrink-0 truncate">{s.tool}</span>
                          <span className="text-muted-foreground/70 truncate">{s.result}</span>
                        </div>
                      ))}
                    </div>
                    {a.stepTrace.length > 8 && (
                      <button
                        onClick={() => setExpandedTrace(isExpanded ? null : a.version)}
                        className="w-full py-1 text-[10px] font-mono text-muted-foreground hover:text-primary transition-colors border-t border-border/30 flex items-center justify-center gap-1"
                      >
                        {isExpanded ? <><ChevronUp className="w-3 h-3" /> COLLAPSE</> : <><ChevronDown className="w-3 h-3" /> {a.stepTrace.length - 8} MORE STEPS</>}
                      </button>
                    )}
                  </CyberCard>
                );
              })}
            </div>
          </motion.div>
        </>
      )}

      {/* ── History ── */}
      {history && history.length > 0 && (
        <motion.div variants={item}>
          <button
            onClick={() => setExpandedHistory((v) => !v)}
            className="w-full font-mono text-xs text-muted-foreground border border-border/30 py-2 px-4 flex items-center gap-2 hover:text-primary hover:border-primary/30 transition-colors"
          >
            <History className="w-3 h-3" />
            COMPARISON HISTORY ({history.length} runs)
            {expandedHistory ? <ChevronUp className="w-3 h-3 ml-auto" /> : <ChevronDown className="w-3 h-3 ml-auto" />}
          </button>
          <AnimatePresence>
            {expandedHistory && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                <CyberCard className="overflow-hidden">
                  <table className="w-full font-mono text-xs text-left">
                    <thead>
                      <tr className="border-b border-border/50 bg-black/10 text-muted-foreground">
                        <th className="px-4 py-2 font-normal">Target</th>
                        <th className="px-4 py-2 font-normal">Objective</th>
                        <th className="px-4 py-2 font-normal text-center">Runs</th>
                        <th className="px-4 py-2 font-normal text-center text-gray-400">V1 SR</th>
                        <th className="px-4 py-2 font-normal text-center text-green-400">V2 SR</th>
                        <th className="px-4 py-2 font-normal text-center text-cyan-400">V3 SR</th>
                        <th className="px-4 py-2 font-normal">Date</th>
                        <th className="px-4 py-2 font-normal"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/20">
                      {[...history].reverse().map((r) => {
                        const run = r as unknown as ComparisonRun;
                        const rv1 = run.agents?.find((a) => a.version === "v1");
                        const rv2 = run.agents?.find((a) => a.version === "v2");
                        const rv3 = run.agents?.find((a) => a.version === "v3");
                        return (
                          <tr key={run.id} className="hover:bg-white/5 transition-colors">
                            <td className="px-4 py-2 text-foreground">{run.target}</td>
                            <td className="px-4 py-2 text-muted-foreground max-w-[200px] truncate">{run.objective}</td>
                            <td className="px-4 py-2 text-center">{run.runs}</td>
                            <td className="px-4 py-2 text-center text-gray-400">{formatPercentage(rv1?.successRate)}</td>
                            <td className="px-4 py-2 text-center text-green-400">{formatPercentage(rv2?.successRate)}</td>
                            <td className="px-4 py-2 text-center text-cyan-400 font-bold">{formatPercentage(rv3?.successRate)}</td>
                            <td className="px-4 py-2 text-muted-foreground">{new Date(run.createdAt).toLocaleDateString()}</td>
                            <td className="px-4 py-2">
                              <div className="flex gap-2">
                                <CyberButton variant="outline" className="px-2 py-0.5 text-[10px]" onClick={() => setCurrentRun(run)}>
                                  VIEW
                                </CyberButton>
                                <CyberButton variant="secondary" className="px-2 py-0.5 text-[10px]" onClick={() => downloadComparisonPDF(run)}>
                                  <Download className="w-3 h-3" />
                                </CyberButton>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </CyberCard>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
}

// ─── MetricRow helper ────────────────────────────────────────────────────────

function MetricRow({
  label, formula, fmt, v1, v2, v3, highlight = false, lowerIsBetter = false,
}: {
  label: string;
  formula: string;
  fmt: (v: number | undefined) => string;
  v1?: number;
  v2?: number;
  v3?: number;
  highlight?: boolean;
  lowerIsBetter?: boolean;
}) {
  const vals = [v1, v2, v3].map((v) => v ?? 0);
  const best = lowerIsBetter ? Math.min(...vals) : Math.max(...vals);
  const isBest = (v: number | undefined) => v !== undefined && Math.abs((v ?? 0) - best) < 0.0001;

  return (
    <tr className={cn("hover:bg-white/5 transition-colors", highlight && "bg-white/[0.02]")}>
      <td className="px-4 py-2 text-foreground/90 font-medium">{label}</td>
      <td className="px-4 py-2 text-muted-foreground/50 text-[9px]">{formula}</td>
      <td className={cn("px-4 py-2 text-center", isBest(v1) ? "text-gray-200 font-bold" : "text-gray-500")}>{fmt(v1)}</td>
      <td className={cn("px-4 py-2 text-center", isBest(v2) ? "text-green-200 font-bold" : "text-green-600")}>{fmt(v2)}</td>
      <td className={cn("px-4 py-2 text-center", isBest(v3) ? "text-cyan-200 font-bold" : "text-cyan-700")}>{fmt(v3)}</td>
    </tr>
  );
}
