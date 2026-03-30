import { useGetSession } from "@workspace/api-client-react";
import { CyberCard, CyberBadge } from "@/components/cyber-ui";
import { useParams, Link } from "wouter";
import { Terminal, ArrowLeft, Loader2, Activity, Server, Clock, Database, CheckCircle2, XCircle } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { formatPercentage } from "@/lib/utils";

export default function SessionDetailPage() {
  const params = useParams();
  const { data: session, isLoading, error } = useGetSession(params.id || "");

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

  const isSuccess = session.success;
  const isFailed = session.status === 'failed' || (!isSuccess && session.status === 'completed');

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'running': return <CyberBadge variant="warning" className="animate-pulse">RUNNING</CyberBadge>;
      case 'completed': return <CyberBadge variant="success">COMPLETED</CyberBadge>;
      case 'failed': return <CyberBadge variant="danger">FAILED</CyberBadge>;
      default: return <CyberBadge>{status.toUpperCase()}</CyberBadge>;
    }
  };

  const progressPercentage = session.totalMilestones > 0 
    ? (session.milestones / session.totalMilestones) * 100 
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
            SESSION_ID: {session.id}
          </h1>
        </div>
        <div className="flex gap-3">
          {getStatusBadge(session.status)}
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
                <div className="font-mono text-lg">{session.target}</div>
              </div>
              <div>
                <div className="text-xs font-mono text-muted-foreground mb-1">ARCHITECTURE</div>
                <div className="font-mono text-lg uppercase text-secondary">{session.version}</div>
              </div>
              <div className="col-span-2">
                <div className="text-xs font-mono text-muted-foreground mb-1">OBJECTIVE</div>
                <div className="font-mono text-sm bg-black/30 p-3 rounded border border-border/50 text-foreground/90">
                  {session.objective}
                </div>
              </div>
              <div>
                <div className="text-xs font-mono text-muted-foreground mb-1">CURRENT_PHASE</div>
                <div className="font-mono text-md capitalize text-accent">{session.phaseReached?.replace('-', ' ') || 'Initialization'}</div>
              </div>
              <div>
                <div className="text-xs font-mono text-muted-foreground mb-1">START_TIME</div>
                <div className="font-mono text-sm flex items-center"><Clock className="w-3 h-3 mr-2 text-muted-foreground"/> {format(new Date(session.createdAt), 'yyyy-MM-dd HH:mm:ss')}</div>
              </div>
            </div>
          </CyberCard>

          <CyberCard className="p-6">
            <h3 className="font-mono text-primary flex items-center border-b border-border/50 pb-2 mb-6"><Activity className="w-4 h-4 mr-2" /> PROGRESS_TELEMETRY</h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-muted-foreground">MILESTONES ({session.milestones}/{session.totalMilestones})</span>
                  <span className="text-primary">{formatPercentage(session.milestones / session.totalMilestones)}</span>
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
                  <span className="text-muted-foreground">SUBTASKS ({session.subtasksCompleted}/{session.totalSubtasks})</span>
                  <span className="text-secondary">{formatPercentage(session.subtasksCompleted / session.totalSubtasks)}</span>
                </div>
                <div className="h-2 w-full bg-black/50 border border-border/50 overflow-hidden">
                  <div 
                    className="h-full bg-secondary transition-all duration-1000 ease-out"
                    style={{ width: `${(session.subtasksCompleted / Math.max(1, session.totalSubtasks)) * 100}%` }}
                  />
                </div>
              </div>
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
                <span className="font-mono text-xl text-foreground">{session.steps}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-sm font-mono text-muted-foreground">TOOL_QUERIES</span>
                <span className="font-mono text-xl text-foreground">{session.queries}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-sm font-mono text-muted-foreground">EFFICIENCY_RATIO</span>
                <span className="font-mono text-lg text-accent">
                  {session.steps > 0 ? (session.queries / session.steps).toFixed(2) : '0.00'}
                </span>
              </div>
            </div>
          </CyberCard>
          
          <div className="p-4 border border-primary/20 bg-primary/5 text-primary text-xs font-mono text-center">
            LIVE_TELEMETRY_STREAM_CONNECTED
            <div className="w-full h-1 bg-primary/20 mt-2 overflow-hidden">
              <div className="w-1/3 h-full bg-primary animate-[translate_2s_infinite]" />
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
