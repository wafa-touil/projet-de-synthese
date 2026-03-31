import { getGetSessionQueryKey, useGetSession } from "@workspace/api-client-react";
import { CyberCard, CyberBadge } from "@/components/cyber-ui";
import { useParams, Link } from "wouter";
import { Terminal, ArrowLeft, Loader2, Activity, Server, Clock, Database, CheckCircle2, XCircle, GitBranch, FileText } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { formatPercentage } from "@/lib/utils";

type SessionTraceEntry = {
  step: number;
  tool: string;
  phase: string;
  result: string;
};

type ExtendedSession = {
  trace?: SessionTraceEntry[];
  missionSummary?: string;
};

export default function SessionDetailPage() {
  const params = useParams();
  const { data: session, isLoading, error, isFetching } = useGetSession(params.id || "", {
    query: {
      enabled: Boolean(params.id),
      queryKey: getGetSessionQueryKey(params.id || ""),
      refetchInterval: 2000,
      refetchIntervalInBackground: true,
      refetchOnWindowFocus: true,
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center mt-20">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="space-y-4">
        <Link href="/sessions" className="text-primary font-mono text-sm hover:underline flex items-center"><ArrowLeft className="w-4 h-4 mr-1"/> Return</Link>
        <div className="text-destructive font-mono border border-destructive p-4 bg-destructive/10">
          [ERROR] Session not found or access denied.
        </div>
      </div>
    );
  }

  const sessionView = session as typeof session & ExtendedSession;

  const isSuccess = sessionView.success;
  const isFailed = sessionView.status === 'failed' || (!isSuccess && sessionView.status === 'completed');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'running': return <CyberBadge variant="warning" className="animate-pulse">RUNNING</CyberBadge>;
      case 'completed': return <CyberBadge variant="success">COMPLETED</CyberBadge>;
      case 'failed': return <CyberBadge variant="danger">FAILED</CyberBadge>;
      default: return <CyberBadge>{status.toUpperCase()}</CyberBadge>;
    }
  };

  const progressPercentage = sessionView.totalMilestones > 0 
    ? (sessionView.milestones / sessionView.totalMilestones) * 100 
    : 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-5xl mx-auto">
      <Link href="/sessions" className="text-muted-foreground font-mono text-sm hover:text-primary transition-colors flex items-center w-fit">
        <ArrowLeft className="w-4 h-4 mr-1"/> BACK_TO_SESSIONS
      </Link>

      <div className="flex justify-between items-end border-b border-border/50 pb-4">
        <div>
          <h1 className="text-2xl font-bold font-mono text-foreground glow-text flex items-center">
            <Terminal className="mr-3 w-6 h-6 text-primary" /> 
            SESSION_ID: {sessionView.id}
          </h1>
        </div>
        <div className="flex gap-3">
          {getStatusBadge(sessionView.status)}
          {isSuccess && <CyberBadge variant="success" className="flex items-center"><CheckCircle2 className="w-3 h-3 mr-1"/> MISSION_SUCCESS</CyberBadge>}
          {isFailed && <CyberBadge variant="danger" className="flex items-center"><XCircle className="w-3 h-3 mr-1"/> MISSION_FAILED</CyberBadge>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Details */}
        <div className="md:col-span-2 space-y-6">
          <CyberCard className="p-6">
            <h3 className="font-mono text-primary flex items-center border-b border-border/50 pb-2 mb-4"><Server className="w-4 h-4 mr-2" /> OPERATION_DETAILS</h3>
            
            <div className="grid grid-cols-2 gap-y-6 gap-x-4">
              <div>
                <div className="text-xs font-mono text-muted-foreground mb-1">TARGET</div>
                <div className="font-mono text-lg">{sessionView.target}</div>
              </div>
              <div>
                <div className="text-xs font-mono text-muted-foreground mb-1">ARCHITECTURE</div>
                <div className="font-mono text-lg uppercase text-secondary">{sessionView.version}</div>
              </div>
              <div className="col-span-2">
                <div className="text-xs font-mono text-muted-foreground mb-1">OBJECTIVE</div>
                <div className="font-mono text-sm bg-black/30 p-3 rounded border border-border/50 text-foreground/90">
                  {sessionView.objective}
                </div>
              </div>
              <div>
                <div className="text-xs font-mono text-muted-foreground mb-1">CURRENT_PHASE</div>
                <div className="font-mono text-md capitalize text-accent">{sessionView.phaseReached?.replace('-', ' ') || 'Initialization'}</div>
              </div>
              <div>
                <div className="text-xs font-mono text-muted-foreground mb-1">START_TIME</div>
                <div className="font-mono text-sm flex items-center"><Clock className="w-3 h-3 mr-2 text-muted-foreground"/> {format(new Date(sessionView.createdAt), 'yyyy-MM-dd HH:mm:ss')}</div>
              </div>
            </div>
          </CyberCard>

          <CyberCard className="p-6">
            <h3 className="font-mono text-primary flex items-center border-b border-border/50 pb-2 mb-4"><FileText className="w-4 h-4 mr-2" /> MISSION_SUMMARY</h3>
            <div className="font-mono text-sm bg-black/30 p-4 rounded border border-border/50 text-foreground/90 leading-7">
              {sessionView.missionSummary || "No summary available yet. The session is still preparing mission results."}
            </div>
          </CyberCard>

          <CyberCard className="p-6">
            <h3 className="font-mono text-primary flex items-center border-b border-border/50 pb-2 mb-6"><Activity className="w-4 h-4 mr-2" /> PROGRESS_TELEMETRY</h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted-foreground">MILESTONES ({sessionView.milestones}/{sessionView.totalMilestones})</span>
                  <span className="text-primary">{formatPercentage(sessionView.milestones / sessionView.totalMilestones)}</span>
                </div>
                <div className="h-2 w-full bg-black/50 border border-border/50 overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-1000 ease-out relative"
                    style={{ width: `${progressPercentage}%` }}
                  >
                    <div className="absolute top-0 bottom-0 left-0 right-0 cyber-scanline opacity-50"></div>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted-foreground">SUBTASKS ({sessionView.subtasksCompleted}/{sessionView.totalSubtasks})</span>
                  <span className="text-secondary">{formatPercentage(sessionView.subtasksCompleted / sessionView.totalSubtasks)}</span>
                </div>
                <div className="h-2 w-full bg-black/50 border border-border/50 overflow-hidden">
                  <div 
                    className="h-full bg-secondary transition-all duration-1000 ease-out"
                    style={{ width: `${(sessionView.subtasksCompleted / Math.max(1, sessionView.totalSubtasks)) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </CyberCard>

          <CyberCard className="p-6">
            <h3 className="font-mono text-primary flex items-center border-b border-border/50 pb-2 mb-4"><GitBranch className="w-4 h-4 mr-2" /> LIVE_TRACE</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {(sessionView.trace && sessionView.trace.length > 0) ? (
                sessionView.trace.map((entry) => (
                  <div key={`${entry.step}-${entry.tool}`} className="border border-border/40 bg-black/20 p-3 font-mono text-xs">
                    <div className="flex justify-between gap-3">
                      <span className="text-primary">STEP_{entry.step}</span>
                      <span className="text-secondary uppercase">{entry.phase}</span>
                    </div>
                    <div className="mt-1 text-cyan-300">{entry.tool}</div>
                    <div className="mt-2 text-foreground/85 leading-6">{entry.result}</div>
                  </div>
                ))
              ) : (
                <div className="font-mono text-xs text-muted-foreground">
                  No trace events yet. The engine will append entries here as the mission progresses.
                </div>
              )}
            </div>
          </CyberCard>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-6">
          <CyberCard className="p-6">
            <h3 className="font-mono text-primary flex items-center border-b border-border/50 pb-2 mb-4"><Database className="w-4 h-4 mr-2" /> EXECUTION_STATS</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-sm font-mono text-muted-foreground">STEPS_TAKEN</span>
                <span className="font-mono text-xl text-foreground">{sessionView.steps}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-sm font-mono text-muted-foreground">TOOL_QUERIES</span>
                <span className="font-mono text-xl text-foreground">{sessionView.queries}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-sm font-mono text-muted-foreground">EFFICIENCY_RATIO</span>
                <span className="font-mono text-lg text-accent">
                  {sessionView.steps > 0 ? (sessionView.queries / sessionView.steps).toFixed(2) : '0.00'}
                </span>
              </div>
            </div>
          </CyberCard>
          
          <div className="p-4 border border-primary/20 bg-primary/5 text-primary text-xs font-mono text-center">
            {sessionView.status === "running"
              ? "AUTO_REFRESH_ACTIVE - CHECKING STATUS EVERY 2S"
              : "AUTO_REFRESH_ACTIVE - SESSION SNAPSHOT UP TO DATE"}
            <div className="w-full h-1 bg-primary/20 mt-2 overflow-hidden">
              <div className="w-1/3 h-full bg-primary animate-[translate_2s_infinite]" />
            </div>
            {isFetching && (
              <div className="mt-2 text-[10px] text-primary/80">
                REFRESHING_SESSION_STATE...
              </div>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
