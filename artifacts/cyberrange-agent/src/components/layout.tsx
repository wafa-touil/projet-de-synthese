import { Link, useLocation } from "wouter";
import { Activity, LayoutDashboard, PlusSquare, Terminal, ShieldAlert, Cpu, Brain, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const LLM_INFO = {
  model: "qwen2.5:3b",
  provider: "Ollama",
  access: "Local Runtime",
  contextWindow: "Local context",
  temperature: "0.2",
  framework: "Structured JSON planning",
};

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/comparisons", label: "Comparisons", icon: Activity },
    { href: "/sessions", label: "Sessions", icon: LayoutDashboard },
    { href: "/sessions/new", label: "New Target", icon: PlusSquare },
  ];

  return (
    <div className="min-h-screen flex bg-background text-foreground font-sans cyber-scanline">
      {/* Sidebar */}
      <div className="w-64 border-r border-border bg-card/50 flex flex-col z-10 backdrop-blur-sm">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-border shrink-0">
          <ShieldAlert className="w-6 h-6 text-primary mr-3 shrink-0" />
          <span className="font-mono font-bold tracking-widest text-primary glow-text">CYBER_RANGE</span>
        </div>

        {/* Nav */}
        <div className="p-4">
          <div className="text-xs font-mono text-muted-foreground mb-4 uppercase tracking-widest">
            [ MAIN_MENU ]
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isExactMatch = location === item.href;
              const isChildMatch =
                item.href !== "/comparisons" &&
                item.href !== "/sessions" &&
                location.startsWith(item.href);
              const trulyActive = isExactMatch || isChildMatch;

              return (
                <Link key={item.href} href={item.href} className="block">
                  <div
                    className={cn(
                      "flex items-center px-4 py-3 text-sm font-mono transition-all duration-200 cursor-pointer border-l-2",
                      trulyActive
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-transparent text-muted-foreground hover:bg-white/5 hover:text-foreground hover:border-border"
                    )}
                  >
                    <Icon className="w-4 h-4 mr-3 shrink-0" />
                    {item.label}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* LLM Info Panel */}
        <div className="mx-3 mb-3 border border-primary/20 bg-primary/5 rounded-none p-3">
          <div className="flex items-center gap-2 mb-3 border-b border-primary/10 pb-2">
            <Brain className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="font-mono text-[10px] text-primary uppercase tracking-wider font-bold">LLM Engine</span>
          </div>
          <div className="space-y-1.5">
            <LLMRow icon={<Cpu className="w-3 h-3 text-cyan-400" />} label="Model" value={LLM_INFO.model} highlight />
            <LLMRow label="Provider" value={LLM_INFO.provider} />
            <LLMRow label="Access" value={LLM_INFO.access} />
            <LLMRow label="Context" value={LLM_INFO.contextWindow} />
            <LLMRow label="Temp." value={LLM_INFO.temperature} />
            <LLMRow icon={<Zap className="w-3 h-3 text-yellow-400" />} label="Mode" value="JSON planning" />
          </div>
          <div className="mt-2 pt-2 border-t border-primary/10">
            <div className="font-mono text-[9px] text-muted-foreground/60 leading-relaxed">
              Each agent version uses the same local LLM. Memory and mission-state scaffolding create the behavior differences.
            </div>
          </div>
        </div>

        {/* Status footer */}
        <div className="p-4 border-t border-border shrink-0">
          <div className="flex items-center text-xs font-mono text-muted-foreground">
            <Terminal className="w-4 h-4 mr-2 shrink-0" />
            <span>SYS.STATUS: <span className="text-secondary">ONLINE</span></span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative z-0 overflow-y-auto">
        {/* Top bar */}
        <header className="h-16 border-b border-border/50 flex items-center px-8 justify-between backdrop-blur-md sticky top-0 z-20 bg-background/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="font-mono text-sm text-muted-foreground">
              {location === "/" ? "/comparisons" : location}
            </div>
            <div className="hidden sm:flex items-center gap-1.5 border border-primary/20 bg-primary/5 px-2 py-0.5 rounded-sm">
              <Brain className="w-3 h-3 text-primary" />
              <span className="font-mono text-[10px] text-primary">{LLM_INFO.model}</span>
              <span className="font-mono text-[10px] text-muted-foreground">· {LLM_INFO.provider}</span>
            </div>
          </div>
          <div className="flex space-x-2">
            <div className="w-2 h-2 rounded-full bg-primary/50 animate-pulse" />
            <div className="w-2 h-2 rounded-full bg-secondary/50 animate-pulse delay-75" />
            <div className="w-2 h-2 rounded-full bg-accent/50 animate-pulse delay-150" />
          </div>
        </header>

        <div className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

function LLMRow({
  label,
  value,
  highlight = false,
  icon,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-1">
      <div className="flex items-center gap-1 min-w-0">
        {icon ?? <span className="w-3 h-3 shrink-0" />}
        <span className="font-mono text-[10px] text-muted-foreground truncate">{label}</span>
      </div>
      <span
        className={cn(
          "font-mono text-[10px] font-bold shrink-0",
          highlight ? "text-cyan-400" : "text-foreground/80"
        )}
      >
        {value}
      </span>
    </div>
  );
}
