import { Badge } from "@/components/ui/badge";
import type { RunStatus } from "@/api/types";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<RunStatus, { variant: "default" | "secondary" | "success" | "warning" | "destructive" | "info" | "outline"; pulse?: boolean }> = {
  RUNNING: { variant: "info", pulse: true },
  WAITING_APPROVAL: { variant: "warning", pulse: true },
  APPROVED: { variant: "secondary" },
  EXECUTING: { variant: "info", pulse: true },
  EXECUTED: { variant: "success" },
  STOPPED: { variant: "secondary" },
  COMPLETED: { variant: "success" },
  FAILED: { variant: "destructive" },
  REJECTED: { variant: "destructive" },
};

export function RunStatusBadge({
  status,
  className,
}: {
  status: RunStatus;
  className?: string;
}) {
  const style = STATUS_STYLE[status];
  return (
    <Badge variant={style.variant} className={cn("tabular-nums", className)}>
      {style.pulse ? (
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
          <span className="relative inline-flex size-1.5 rounded-full bg-current" />
        </span>
      ) : null}
      {status.replace("_", " ")}
    </Badge>
  );
}
