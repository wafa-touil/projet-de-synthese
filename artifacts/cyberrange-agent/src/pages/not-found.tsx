import { CyberCard, CyberButton } from "@/components/cyber-ui";
import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] w-full flex items-center justify-center bg-background p-4 cyber-scanline">
      <CyberCard className="max-w-md w-full p-8 text-center border-destructive/50 shadow-[0_0_30px_rgba(225,29,72,0.15)]">
        <AlertTriangle className="w-16 h-16 text-destructive mx-auto mb-6 animate-pulse" />
        <h1 className="text-2xl font-bold font-mono text-destructive mb-2 tracking-widest glow-text">404_NOT_FOUND</h1>
        <p className="text-muted-foreground font-mono text-sm mb-8">
          The requested system node does not exist or access is restricted. Verify path and try again.
        </p>
        <Link href="/comparisons">
          <CyberButton variant="outline" className="w-full">
            RETURN_TO_MAIN_DASHBOARD
          </CyberButton>
        </Link>
      </CyberCard>
    </div>
  );
}
