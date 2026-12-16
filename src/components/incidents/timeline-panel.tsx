import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { JsonView } from "@/components/shared/json-view";
import { Clock } from "lucide-react";
import { fmtDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { RunEvent } from "@/api/types";

const TERMINAL_TYPES = new Set(["run_completed", "run_failed"]);

export function TimelinePanel({
  events,
  live,
}: {
  events: RunEvent[];
  live: boolean;
}) {
  const sorted = useMemo(
    () => [...events].sort((a, b) => a.id - b.id),
    [events]
  );

  if (sorted.length === 0) {
    return (
      <EmptyState
        icon={<Clock className="size-10" />}
        title="No events yet"
        description={
          live
            ? "The agent is starting up — events will stream in here."
            : "This run has not produced any events."
        }
      />
    );
  }

  const lastId = sorted[sorted.length - 1].id;

  return (
    <ol className="space-y-0">
      {sorted.map((event) => {
        const terminal = TERMINAL_TYPES.has(event.type);
        const hasData =
          event.data && Object.keys(event.data as object).length > 0;
        const isLast = event.id === lastId;
        return (
          <li key={event.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "mt-1.5 size-2.5 shrink-0 rounded-full border-2",
                  terminal
                    ? "border-success bg-success"
                    : "bg-info border-info",
                  live && isLast && !terminal ? "animate-pulse" : null
                )}
              />
              {!isLast ? (
                <span className="bg-border w-px flex-1" />
              ) : null}
            </div>
            <div className={cn("min-w-0 flex-1", isLast ? "pb-1" : "pb-5")}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted-foreground text-xs tabular-nums">
                  {fmtDateTime(event.created_at)}
                </span>
                <Badge
                  variant={terminal ? "success" : "secondary"}
                  className="font-mono text-[11px]"
                >
                  {event.type}
                </Badge>
                {event.step ? (
                  <span className="text-muted-foreground text-xs">
                    step: {event.step}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm">{event.message}</p>
              {hasData ? (
                <JsonView
                  value={event.data}
                  maxHeight="max-h-48"
                  className="mt-2"
                />
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
