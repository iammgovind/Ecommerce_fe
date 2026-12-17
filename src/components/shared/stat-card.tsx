import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: "default" | "success" | "warning" | "destructive" | "info";
}) {
  const toneText: Record<string, string> = {
    default: "",
    success: "text-success",
    warning: "text-warning",
    destructive: "text-destructive",
    info: "text-info",
  };
  return (
    <Card className="border-primary/20 from-accent/80 via-card to-card gap-2 bg-gradient-to-br py-4 shadow-[0_12px_32px_-18px_var(--glow)] transition-transform duration-200 hover:-translate-y-0.5">
      <CardContent className="space-y-1">
        <div className="text-accent-foreground/80 flex items-center gap-2 text-xs font-medium tracking-wide uppercase">
          {icon ? (
            <span className="bg-primary/15 text-primary flex size-6 shrink-0 items-center justify-center rounded-md">
              {icon}
            </span>
          ) : null}
          {label}
        </div>
        <div
          className={cn(
            "text-primary text-2xl font-semibold tabular-nums",
            toneText[tone]
          )}
        >
          {value}
        </div>
        {hint ? <div className="text-muted-foreground text-xs">{hint}</div> : null}
      </CardContent>
    </Card>
  );
}
