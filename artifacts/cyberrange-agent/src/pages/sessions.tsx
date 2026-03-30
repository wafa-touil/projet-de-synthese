import { useListSessions } from "@workspace/api-client-react";
import { CyberCard, CyberBadge, CyberButton } from "@/components/cyber-ui";
import { Link } from "wouter";
import { Terminal, Plus, ArrowRight, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function SessionsPage() {
  const { data: sessions, isLoading, error } = useListSessions();

  if (isLoading) {
    return (
      <div className="flex justify-center mt-20">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (error) {
    return <div className="text-destructive font-mono border border-destructive p-4 bg-destructive/10">Failed to load active sessions.</div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'running': return <CyberBadge variant="warning" className="animate-pulse">RUNNING</CyberBadge>;
      case 'completed': return <CyberBadge variant="success">COMPLETED</CyberBadge>;
      case 'failed': return <CyberBadge variant="danger">FAILED</CyberBadge>;
      default: return <CyberBadge>{status.toUpperCase()}</CyberBadge>;
    }
  };

  const getVersionColor = (v: string) => {
    switch(v) {
      case 'v1': return 'text-muted-foreground';
      case 'v2': return 'text-secondary';
      case 'v3': return 'text-primary font-bold';
      default: return '';
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex justify-between items-end border-b border-border/50 pb-4">
        <div>
          <h1 className="text-3xl font-bold font-mono text-foreground glow-text">ACTIVE_SESSIONS</h1>
          <p className="text-muted-foreground font-mono text-sm mt-2">Monitor and audit autonomous agent operations.</p>
        </div>
        <Link href="/sessions/new">
          <CyberButton className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> DEPLOY_NEW_AGENT
          </CyberButton>
        </Link>
      </div>

      <CyberCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-mono text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-black/40 border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Session_ID</th>
                <th className="px-6 py-4 font-medium">Version</th>
                <th className="px-6 py-4 font-medium">Target</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Phase</th>
                <th className="px-6 py-4 font-medium">Started</th>
                <th className="px-6 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {sessions?.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                    <Terminal className="w-8 h-8 mx-auto mb-3 opacity-50" />
                    NO_ACTIVE_SESSIONS_FOUND
                  </td>
                </tr>
              )}
              {sessions?.map((session) => (
                <tr key={session.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4 text-muted-foreground">
                    {session.id.substring(0, 8)}...
                  </td>
                  <td className={`px-6 py-4 uppercase ${getVersionColor(session.version)}`}>
                    {session.version}
                  </td>
                  <td className="px-6 py-4 text-foreground">
                    {session.target}
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(session.status)}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground capitalize">
                    {session.phaseReached?.replace('-', ' ') || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">
                    {format(new Date(session.createdAt), 'MMM dd, HH:mm')}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/sessions/${session.id}`}>
                      <CyberButton variant="outline" className="px-2 py-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                        INSPECT <ArrowRight className="w-3 h-3 inline ml-1" />
                      </CyberButton>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CyberCard>
    </motion.div>
  );
}
