import * as React from "react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

export const CyberCard = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "bg-card border border-card-border rounded-none relative transition-all duration-300",
        "before:absolute before:top-0 before:left-0 before:w-2 before:h-2 before:border-t-2 before:border-l-2 before:border-primary/50",
        "after:absolute after:bottom-0 after:right-0 after:w-2 after:h-2 after:border-b-2 after:border-r-2 after:border-primary/50",
        className
      )}
      {...props}
    />
  )
);
CyberCard.displayName = "CyberCard";

export const CyberButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'danger' }>(
  ({ className, variant = 'primary', ...props }, ref) => {
    const variants = {
      primary: "bg-primary/10 text-primary border-primary/50 hover:bg-primary/20 hover:border-primary hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]",
      secondary: "bg-secondary/10 text-secondary border-secondary/50 hover:bg-secondary/20 hover:border-secondary hover:shadow-[0_0_15px_rgba(34,197,94,0.4)]",
      outline: "bg-transparent text-foreground border-border hover:border-primary/50 hover:text-primary",
      danger: "bg-destructive/10 text-destructive border-destructive/50 hover:bg-destructive/20 hover:border-destructive hover:shadow-[0_0_15px_rgba(225,29,72,0.4)]",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "px-4 py-2 border font-mono text-sm uppercase tracking-wider transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);
CyberButton.displayName = "CyberButton";

export const CyberBadge = ({ children, variant = 'default', className }: { children: React.ReactNode, variant?: 'default' | 'success' | 'warning' | 'danger', className?: string }) => {
  const variants = {
    default: "bg-primary/10 text-primary border-primary/30",
    success: "bg-secondary/10 text-secondary border-secondary/30",
    warning: "bg-yellow-500/10 text-yellow-500 border-yellow-500/30",
    danger: "bg-destructive/10 text-destructive border-destructive/30",
  };
  
  return (
    <span className={cn("px-2 py-0.5 text-xs font-mono border rounded-sm", variants[variant], className)}>
      {children}
    </span>
  );
}

export const CyberInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-none border border-border bg-input/50 px-3 py-2 text-sm font-mono ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
        className
      )}
      {...props}
    />
  )
);
CyberInput.displayName = "CyberInput";
