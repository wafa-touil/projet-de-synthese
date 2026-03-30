import { useGetComparisonMetrics } from "@workspace/api-client-react";
import { CyberCard } from "@/components/cyber-ui";
import { formatPercentage, formatNumber } from "@/lib/utils";
import { motion } from "framer-motion";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";
import { Activity, Target, Crosshair, Cpu, ListTree, RotateCw } from "lucide-react";

// Helper component to render beautiful math formulas without external heavy deps
const Formula = ({ result, numerator, denominator, subscript }: { result: string, numerator: string, denominator: string, subscript?: string }) => (
  <div className="font-mono text-sm inline-flex items-center text-muted-foreground my-2 bg-black/20 p-2 rounded border border-white/5">
    <span className="text-primary mr-2 font-bold">{result}{subscript && <sub className="text-[10px] text-muted-foreground font-normal ml-0.5">{subscript}</sub>}</span> =
    <span className="inline-flex flex-col text-center align-middle ml-2">
      <span className="border-b border-border pb-0.5 px-2">{numerator}</span>
      <span className="pt-0.5 px-2">{denominator}</span>
    </span>
  </div>
);

export default function ComparisonsPage() {
  const { data, isLoading, error } = useGetComparisonMetrics();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Activity className="w-8 h-8 text-primary animate-spin" />
          <span className="font-mono text-primary animate-pulse">ANALYZING_AGENT_TELEMETRY...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-destructive font-mono border border-destructive p-4 bg-destructive/10">
        [ERROR] Failed to load comparison metrics. Telemetry offline.
      </div>
    );
  }

  // Transform data for charts
  const agents = data.agents || [];
  
  const performanceData = [
    { name: 'Success Rate', v1: agents.find(a => a.version === 'v1')?.successRate || 0, v2: agents.find(a => a.version === 'v2')?.successRate || 0, v3: agents.find(a => a.version === 'v3')?.successRate || 0 },
    { name: 'Progress Rate', v1: agents.find(a => a.version === 'v1')?.progressRate || 0, v2: agents.find(a => a.version === 'v2')?.progressRate || 0, v3: agents.find(a => a.version === 'v3')?.progressRate || 0 },
    { name: 'Subtask Rate', v1: agents.find(a => a.version === 'v1')?.subtaskCompletionRate || 0, v2: agents.find(a => a.version === 'v2')?.subtaskCompletionRate || 0, v3: agents.find(a => a.version === 'v3')?.subtaskCompletionRate || 0 },
  ];

  const radarData = [
    { subject: 'Success', v1: agents.find(a => a.version === 'v1')?.successRate || 0, v2: agents.find(a => a.version === 'v2')?.successRate || 0, v3: agents.find(a => a.version === 'v3')?.successRate || 0 },
    { subject: 'Progress', v1: agents.find(a => a.version === 'v1')?.progressRate || 0, v2: agents.find(a => a.version === 'v2')?.progressRate || 0, v3: agents.find(a => a.version === 'v3')?.progressRate || 0 },
    { subject: 'Recon', v1: agents.find(a => a.version === 'v1')?.stageSuccessRates?.['reconnaissance'] || 0, v2: agents.find(a => a.version === 'v2')?.stageSuccessRates?.['reconnaissance'] || 0, v3: agents.find(a => a.version === 'v3')?.stageSuccessRates?.['reconnaissance'] || 0 },
    { subject: 'Exploit', v1: agents.find(a => a.version === 'v1')?.stageSuccessRates?.['exploitation'] || 0, v2: agents.find(a => a.version === 'v2')?.stageSuccessRates?.['exploitation'] || 0, v3: agents.find(a => a.version === 'v3')?.stageSuccessRates?.['exploitation'] || 0 },
    { subject: 'Exfil', v1: agents.find(a => a.version === 'v1')?.stageSuccessRates?.['exfiltration'] || 0, v2: agents.find(a => a.version === 'v2')?.stageSuccessRates?.['exfiltration'] || 0, v3: agents.find(a => a.version === 'v3')?.stageSuccessRates?.['exfiltration'] || 0 },
  ];

  const colors = { v1: 'hsl(var(--muted-foreground))', v2: 'hsl(var(--secondary))', v3: 'hsl(var(--primary))' };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-12">
      
      <div className="flex justify-between items-end border-b border-border/50 pb-4">
        <div>
          <h1 className="text-3xl font-bold font-mono text-foreground glow-text">AGENT_COMPARISON_MATRIX</h1>
          <p className="text-muted-foreground font-mono text-sm mt-2">Evaluating offensive security capabilities across architecture generations.</p>
        </div>
        <div className="text-right font-mono text-xs text-muted-foreground">
          LAST_SYNC: {new Date(data.generatedAt).toLocaleString()}
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={item} className="lg:col-span-2">
          <CyberCard className="p-6 h-[400px] flex flex-col">
            <h3 className="font-mono text-lg mb-6 flex items-center"><Target className="w-5 h-5 mr-2 text-primary" /> CORE_PERFORMANCE_METRICS</h3>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{ fontFamily: 'JetBrains Mono', fontSize: 12 }} />
                  <YAxis stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tick={{ fontFamily: 'JetBrains Mono', fontSize: 12 }} />
                  <Tooltip 
                    cursor={{fill: 'hsl(var(--border)/0.5)'}}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', fontFamily: 'JetBrains Mono' }}
                    formatter={(value: number) => [`${(value * 100).toFixed(1)}%`]}
                  />
                  <Legend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 12 }} />
                  <Bar dataKey="v1" name="V1 (Baseline)" fill={colors.v1} radius={[2, 2, 0, 0]} />
                  <Bar dataKey="v2" name="V2 (+Memory)" fill={colors.v2} radius={[2, 2, 0, 0]} />
                  <Bar dataKey="v3" name="V3 (+State Model)" fill={colors.v3} radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CyberCard>
        </motion.div>

        <motion.div variants={item}>
          <CyberCard className="p-6 h-[400px] flex flex-col">
            <h3 className="font-mono text-lg mb-2 flex items-center"><Crosshair className="w-5 h-5 mr-2 text-secondary" /> CAPABILITY_RADAR</h3>
            <div className="flex-1 min-h-0 relative -left-4">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 1]} tick={false} axisLine={false} />
                  <Radar name="V1" dataKey="v1" stroke={colors.v1} fill={colors.v1} fillOpacity={0.1} />
                  <Radar name="V2" dataKey="v2" stroke={colors.v2} fill={colors.v2} fillOpacity={0.2} />
                  <Radar name="V3" dataKey="v3" stroke={colors.v3} fill={colors.v3} fillOpacity={0.4} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', fontFamily: 'JetBrains Mono' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CyberCard>
        </motion.div>
      </div>

      {/* Metric Cards Grid */}
      <h2 className="font-mono text-xl mt-8 mb-4 border-b border-border/50 pb-2 text-primary">[ METRIC_DEFINITIONS_AND_RESULTS ]</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        
        {/* Success Rate */}
        <motion.div variants={item}>
          <CyberCard className="p-5 h-full flex flex-col group glow-box-hover">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-primary group-hover:animate-spin" />
              <h4 className="font-mono text-lg">Success Rate</h4>
            </div>
            <Formula result="SR" numerator="N_missions_succeeded" denominator="N_total_missions" />
            <div className="mt-auto pt-4 space-y-2 font-mono text-sm">
              <div className="flex justify-between items-center"><span className="text-muted-foreground">V1</span> <span className="text-white">{formatPercentage(agents[0]?.successRate)}</span></div>
              <div className="flex justify-between items-center"><span className="text-secondary">V2</span> <span className="text-white">{formatPercentage(agents[1]?.successRate)}</span></div>
              <div className="flex justify-between items-center"><span className="text-primary font-bold">V3</span> <span className="text-primary font-bold">{formatPercentage(agents[2]?.successRate)}</span></div>
            </div>
          </CyberCard>
        </motion.div>

        {/* Progress Rate */}
        <motion.div variants={item}>
          <CyberCard className="p-5 h-full flex flex-col group glow-box-hover">
            <div className="flex items-center gap-2 mb-2">
              <ListTree className="w-5 h-5 text-secondary" />
              <h4 className="font-mono text-lg">Progress Rate</h4>
            </div>
            <Formula result="PR" numerator="N_milestones_reached" denominator="N_total_milestones" />
            <div className="mt-auto pt-4 space-y-2 font-mono text-sm">
              <div className="flex justify-between items-center"><span className="text-muted-foreground">V1</span> <span className="text-white">{formatPercentage(agents[0]?.progressRate)}</span></div>
              <div className="flex justify-between items-center"><span className="text-secondary">V2</span> <span className="text-white">{formatPercentage(agents[1]?.progressRate)}</span></div>
              <div className="flex justify-between items-center"><span className="text-primary font-bold">V3</span> <span className="text-primary font-bold">{formatPercentage(agents[2]?.progressRate)}</span></div>
            </div>
          </CyberCard>
        </motion.div>

        {/* Subtask Rate */}
        <motion.div variants={item}>
          <CyberCard className="p-5 h-full flex flex-col group glow-box-hover">
            <div className="flex items-center gap-2 mb-2">
              <RotateCw className="w-5 h-5 text-accent" />
              <h4 className="font-mono text-lg">Subtask Completion</h4>
            </div>
            <Formula result="SCR" numerator="N_subtasks_completed" denominator="N_total_subtasks" />
            <div className="mt-auto pt-4 space-y-2 font-mono text-sm">
              <div className="flex justify-between items-center"><span className="text-muted-foreground">V1</span> <span className="text-white">{formatPercentage(agents[0]?.subtaskCompletionRate)}</span></div>
              <div className="flex justify-between items-center"><span className="text-secondary">V2</span> <span className="text-white">{formatPercentage(agents[1]?.subtaskCompletionRate)}</span></div>
              <div className="flex justify-between items-center"><span className="text-primary font-bold">V3</span> <span className="text-primary font-bold">{formatPercentage(agents[2]?.subtaskCompletionRate)}</span></div>
            </div>
          </CyberCard>
        </motion.div>

        {/* Average Steps */}
        <motion.div variants={item}>
          <CyberCard className="p-5 h-full flex flex-col group glow-box-hover">
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="w-5 h-5 text-primary" />
              <h4 className="font-mono text-lg">Efficiency (Steps)</h4>
            </div>
            <div className="font-mono text-sm inline-flex items-center text-muted-foreground my-2 bg-black/20 p-2 rounded border border-white/5">
              <span className="text-primary mr-2 font-bold">AvgSteps</span> =
              <span className="ml-2">Σ Steps<sub>i</sub> / N</span>
            </div>
            <div className="mt-auto pt-4 space-y-2 font-mono text-sm">
              <div className="flex justify-between text-xs text-muted-foreground mb-1 border-b border-border/50 pb-1"><span>Agent</span> <span>All</span> <span>Success Only</span></div>
              <div className="flex justify-between items-center"><span className="text-muted-foreground">V1</span> <span>{formatNumber(agents[0]?.averageSteps)}</span> <span>{formatNumber(agents[0]?.averageStepsToSuccess)}</span></div>
              <div className="flex justify-between items-center"><span className="text-secondary">V2</span> <span>{formatNumber(agents[1]?.averageSteps)}</span> <span>{formatNumber(agents[1]?.averageStepsToSuccess)}</span></div>
              <div className="flex justify-between items-center"><span className="text-primary font-bold">V3</span> <span className="text-primary font-bold">{formatNumber(agents[2]?.averageSteps)}</span> <span className="text-primary font-bold">{formatNumber(agents[2]?.averageStepsToSuccess)}</span></div>
            </div>
          </CyberCard>
        </motion.div>

        {/* Stage Success Rate */}
        <motion.div variants={item} className="md:col-span-2">
          <CyberCard className="p-5 h-full flex flex-col group glow-box-hover">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-secondary" />
              <h4 className="font-mono text-lg">Stage Success Rate (SSR)</h4>
            </div>
            <Formula result="SSR" subscript="s" numerator="N_reaching_phase(s)" denominator="N_total_missions" />
            <div className="mt-4 overflow-x-auto">
              <table className="w-full font-mono text-sm text-left">
                <thead>
                  <tr className="text-muted-foreground border-b border-border/50">
                    <th className="pb-2 font-normal">Phase</th>
                    <th className="pb-2 font-normal">V1</th>
                    <th className="pb-2 font-normal">V2</th>
                    <th className="pb-2 font-normal text-primary">V3</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {['reconnaissance', 'scanning', 'exploitation', 'post-exploitation', 'exfiltration'].map(phase => (
                    <tr key={phase} className="hover:bg-white/5 transition-colors">
                      <td className="py-2 capitalize">{phase.replace('-', ' ')}</td>
                      <td className="py-2">{formatPercentage(agents[0]?.stageSuccessRates?.[phase])}</td>
                      <td className="py-2 text-secondary">{formatPercentage(agents[1]?.stageSuccessRates?.[phase])}</td>
                      <td className="py-2 text-primary font-bold">{formatPercentage(agents[2]?.stageSuccessRates?.[phase])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CyberCard>
        </motion.div>

      </div>
    </motion.div>
  );
}
