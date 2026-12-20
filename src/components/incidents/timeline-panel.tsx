import { useMemo } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { JsonView } from "@/components/shared/json-view";
import { Clock, Zap, CheckCircle2, XCircle, Wrench, ChevronRight } from "lucide-react";
import { fmtDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { RunEvent } from "@/api/types";

const TERMINAL_TYPES = new Set(["run_completed", "run_failed"]);
const TOOL_TYPES = new Set(["tool_call", "tool_result", "tool_start", "tool_end"]);

function eventMeta(type: string): {
  color: string;
  glow: string;
  bg: string;
  border: string;
  icon: React.ReactNode;
} {
  if (type === "run_completed")
    return {
      color: "#10b981", glow: "rgba(16,185,129,0.4)", bg: "rgba(16,185,129,0.06)",
      border: "rgba(16,185,129,0.25)",
      icon: <CheckCircle2 className="size-3.5 text-emerald-500" />,
    };
  if (type === "run_failed")
    return {
      color: "#ef4444", glow: "rgba(239,68,68,0.4)", bg: "rgba(239,68,68,0.06)",
      border: "rgba(239,68,68,0.25)",
      icon: <XCircle className="size-3.5 text-red-500" />,
    };
  if (TOOL_TYPES.has(type))
    return {
      color: "#a855f7", glow: "rgba(168,85,247,0.4)", bg: "rgba(168,85,247,0.06)",
      border: "rgba(168,85,247,0.2)",
      icon: <Wrench className="size-3.5 text-purple-500" />,
    };
  return {
    color: "#6366f1", glow: "rgba(99,102,241,0.3)", bg: "rgba(99,102,241,0.04)",
    border: "rgba(99,102,241,0.15)",
    icon: <Zap className="size-3.5 text-indigo-400" />,
  };
}

export function TimelinePanel({ events, live }: { events: RunEvent[]; live: boolean }) {
  const sorted = useMemo(() => [...events].sort((a, b) => a.id - b.id), [events]);

  if (sorted.length === 0) {
    return (
      <EmptyState
        icon={<Clock className="size-10" />}
        title="No events yet"
        description={live ? "The agent is starting up — events will stream in here." : "This run has not produced any events."}
      />
    );
  }

  const lastId = sorted[sorted.length - 1].id;
  const isRunning = live && !TERMINAL_TYPES.has(sorted[sorted.length - 1].type);

  return (
    <>
      <style>{`
        @keyframes shine-sweep {
          0%   { transform: translateX(-100%) skewX(-12deg); }
          100% { transform: translateX(250%) skewX(-12deg); }
        }
        @keyframes glow-pulse {
          0%, 100% { box-shadow: 0 0 8px var(--glow), 0 0 0 1px var(--border-c); }
          50%       { box-shadow: 0 0 20px var(--glow), 0 0 0 1px var(--border-c); }
        }
        .event-active {
          animation: glow-pulse 2s ease-in-out infinite;
        }
        .shine-bar {
          animation: shine-sweep 2s ease-in-out infinite;
        }
      `}</style>

      <div className="space-y-0">
        {/* Live executing indicator */}
        {isRunning && (
          <div className="flex items-center gap-2 mb-3 px-1">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-purple-500 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-purple-500" />
            </span>
            <span className="text-xs font-semibold text-purple-600 tracking-wide">Executing...</span>
            <div className="flex-1 h-px overflow-hidden rounded-full" style={{ background: "rgba(168,85,247,0.15)" }}>
              <div
                className="h-full rounded-full shine-bar"
                style={{
                  width: "40%",
                  background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.6), transparent)",
                }}
              />
            </div>
          </div>
        )}

        <ol className="relative space-y-0">
          {sorted.map((event, idx) => {
            const terminal = TERMINAL_TYPES.has(event.type);
            const isLast = event.id === lastId;
            const isActive = live && isLast && !terminal;
            const hasData = event.data && Object.keys(event.data as object).length > 0;
            const meta = eventMeta(event.type);
            const isTool = TOOL_TYPES.has(event.type);

            return (
              <li key={event.id} className="flex gap-3 group">
                {/* Timeline spine */}
                <div className="flex flex-col items-center shrink-0 w-5">
                  {/* Dot */}
                  <div
                    className="relative mt-3 shrink-0"
                    style={{ "--glow": meta.glow, "--border-c": meta.border } as React.CSSProperties}
                  >
                    {isActive && (
                      <span
                        className="absolute inset-0 rounded-full animate-ping"
                        style={{ background: meta.color, opacity: 0.5 }}
                      />
                    )}
                    <div
                      className={cn("relative size-2.5 rounded-full border-2", isActive && "event-active")}
                      style={{
                        background: meta.color,
                        borderColor: meta.color,
                        boxShadow: isActive ? `0 0 10px ${meta.glow}` : `0 0 4px ${meta.glow}`,
                      }}
                    />
                  </div>
                  {/* Connector line */}
                  {idx < sorted.length - 1 && (
                    <div
                      className="w-px flex-1 mt-1"
                      style={{
                        background: isActive
                          ? `linear-gradient(180deg, ${meta.color}, rgba(168,85,247,0.15))`
                          : "rgba(168,85,247,0.12)",
                        minHeight: "16px",
                      }}
                    />
                  )}
                </div>

                {/* Event card */}
                <div
                  className={cn(
                    "relative flex-1 rounded-xl mb-2 overflow-hidden transition-all duration-300",
                    isActive ? "event-active" : ""
                  )}
                  style={{
                    background: isActive
                      ? `linear-gradient(135deg, ${meta.bg}, rgba(255,255,255,0.8))`
                      : meta.bg,
                    border: `1px solid ${meta.border}`,
                    "--glow": meta.glow,
                    "--border-c": meta.border,
                  } as React.CSSProperties}
                >
                  {/* Shine sweep on active */}
                  {isActive && (
                    <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
                      <div
                        className="absolute top-0 bottom-0 w-1/3 shine-bar"
                        style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)" }}
                      />
                    </div>
                  )}

                  {/* Top shine line on active */}
                  {isActive && (
                    <div className="absolute top-0 left-[10%] right-[10%] h-px"
                      style={{ background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)` }} />
                  )}

                  <div className="relative px-3 py-2.5">
                    {/* Header row */}
                    <div className="flex flex-wrap items-center gap-2">
                      {meta.icon}
                      <span
                        className="text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded-md"
                        style={{ background: `${meta.color}18`, color: meta.color }}
                      >
                        {event.type}
                      </span>
                      {event.step && (
                        <span className="flex items-center gap-0.5 text-[10px] text-gray-500">
                          <ChevronRight className="size-2.5" />
                          {event.step}
                        </span>
                      )}
                      {isTool && (
                        <span
                          className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{ background: "rgba(168,85,247,0.12)", color: "#7c3aed" }}
                        >
                          TOOL
                        </span>
                      )}
                      {isActive && (
                        <span
                          className="text-[9px] font-bold px-1.5 py-0.5 rounded-full animate-pulse"
                          style={{ background: `${meta.color}20`, color: meta.color }}
                        >
                          ● LIVE
                        </span>
                      )}
                      <span className="ml-auto text-[10px] text-gray-400 tabular-nums">
                        {fmtDateTime(event.created_at)}
                      </span>
                    </div>

                    {/* Message */}
                    <p className={cn(
                      "mt-1.5 text-xs leading-relaxed",
                      terminal
                        ? event.type === "run_failed" ? "text-red-600 font-medium" : "text-emerald-600 font-medium"
                        : "text-gray-700"
                    )}>
                      {event.message}
                    </p>

                    {/* Data */}
                    {hasData && (
                      <div className="mt-2">
                        <JsonView value={event.data} maxHeight="max-h-32" className="text-[10px]" />
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}
