import { Link, useLocation } from "wouter";
import { Activity, LayoutDashboard, PlusSquare, Terminal, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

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
        <div className="h-16 flex items-center px-6 border-b border-border">
          <ShieldAlert className="w-6 h-6 text-primary mr-3" />
          <span className="font-mono font-bold tracking-widest text-primary glow-text">CYBER_RANGE</span>
        </div>
        
        <div className="p-4 flex-1">
          <div className="text-xs font-mono text-muted-foreground mb-4 uppercase tracking-widest">
            [ MAIN_MENU ]
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href || (item.href !== "/comparisons" && location.startsWith(item.href) && item.href !== "/sessions");
              const isExactSessionsActive = location === "/sessions" && item.href === "/sessions";
              const trulyActive = item.href === "/sessions" ? isExactSessionsActive : isActive;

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
                    <Icon className="w-4 h-4 mr-3" />
                    {item.label}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex items-center text-xs font-mono text-muted-foreground">
            <Terminal className="w-4 h-4 mr-2" />
            <span>SYS.STATUS: <span className="text-secondary">ONLINE</span></span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative z-0 overflow-y-auto">
        {/* Top decorative bar */}
        <header className="h-16 border-b border-border/50 flex items-center px-8 justify-between backdrop-blur-md sticky top-0 z-20 bg-background/80">
          <div className="font-mono text-sm text-muted-foreground">
            {location === "/" ? "/comparisons" : location}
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
