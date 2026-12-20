import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { LoaderCircle, Play, Siren, Brain, Search, GitMerge, ShieldCheck, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorAlert } from "@/components/shared/error-alert";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { RunStatusBadge } from "@/components/shared/run-status-badge";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { errorMessage } from "@/api/client";
import * as runsApi from "@/api/runs";
import type { RunStatus } from "@/api/types";
import { fmtDateTime } from "@/lib/format";
import { useAuth } from "@/hooks/use-auth";

const PAGE_SIZE = 10;

const INVESTIGATION_STEPS = [
  { icon: Search,      label: "Analyzing incident" },
  { icon: GitMerge,    label: "Checking payment events" },
  { icon: Brain,       label: "Identifying root cause" },
  { icon: ShieldCheck, label: "Validating hypotheses" },
  { icon: FileText,    label: "Preparing recovery plan" },
];

function InvestigationOverlay() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev < INVESTIGATION_STEPS.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-6 space-y-5"
      style={{
        background: "linear-gradient(135deg, #1a0f3c 0%, #2d1060 50%, #1a0a2e 100%)",
        border: "1px solid rgba(168,85,247,0.3)",
        boxShadow: "0 8px 40px rgba(109,40,217,0.3)",
      }}
    >
      {/* Glow orb */}
      <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full opacity-30"
        style={{ background: "radial-gradient(circle, #a855f7 0%, transparent 70%)", filter: "blur(40px)" }} />

      {/* Top shine */}
      <div className="absolute top-0 left-[10%] right-[10%] h-px"
        style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.6), transparent)" }} />

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="relative flex size-9 items-center justify-center rounded-full"
          style={{ background: "linear-gradient(135deg, #a855f7, #7c3aed)", boxShadow: "0 0 20px rgba(168,85,247,0.5)" }}>
          <LoaderCircle className="size-4 text-white animate-spin" />
          <span className="absolute inset-0 rounded-full animate-ping"
            style={{ background: "rgba(168,85,247,0.3)" }} />
        </div>
        <div>
          <div className="text-sm font-bold text-white">AI Agent is investigating...</div>
          <div className="text-[11px] text-white/50">Starting the investigation run</div>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-2">
        {INVESTIGATION_STEPS.map((step, i) => {
          const done = i < activeStep;
          const active = i === activeStep;
          const Icon = step.icon;
          return (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl px-3 py-2 transition-all duration-500"
              style={{
                background: active
                  ? "linear-gradient(135deg, rgba(168,85,247,0.2), rgba(124,58,237,0.1))"
                  : done ? "rgba(255,255,255,0.04)" : "transparent",
                border: active ? "1px solid rgba(168,85,247,0.3)" : "1px solid transparent",
                boxShadow: active ? "0 0 16px rgba(168,85,247,0.15)" : "none",
                opacity: i > activeStep ? 0.3 : 1,
              }}
            >
              <div
                className="flex size-6 shrink-0 items-center justify-center rounded-full"
                style={{
                  background: done
                    ? "rgba(16,185,129,0.2)"
                    : active ? "rgba(168,85,247,0.25)" : "rgba(255,255,255,0.05)",
                  border: done
                    ? "1px solid rgba(16,185,129,0.4)"
                    : active ? "1px solid rgba(168,85,247,0.4)" : "1px solid rgba(255,255,255,0.1)",
                }}
              >
                {done ? (
                  <span className="text-emerald-400 text-[10px] font-bold">✓</span>
                ) : active ? (
                  <LoaderCircle className="size-3 text-purple-400 animate-spin" />
                ) : (
                  <Icon className="size-3 text-white/30" />
                )}
              </div>
              <span className={`text-xs font-medium ${
                done ? "text-emerald-400" : active ? "text-white" : "text-white/30"
              }`}>
                {step.label}
              </span>
              {active && (
                <span className="ml-auto text-[9px] font-bold text-purple-400 animate-pulse">● LIVE</span>
              )}
              {done && (
                <span className="ml-auto text-[9px] text-emerald-400/60">done</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${((activeStep + 1) / INVESTIGATION_STEPS.length) * 100}%`,
            background: "linear-gradient(90deg, #a855f7, #7c3aed, #6d28d9)",
            boxShadow: "0 0 8px rgba(168,85,247,0.6)",
          }}
        />
      </div>
    </div>
  );
}


const RUN_STATUSES: RunStatus[] = [
  "RUNNING",
  "WAITING_APPROVAL",
  "APPROVED",
  "EXECUTING",
  "EXECUTED",
  "STOPPED",
  "COMPLETED",
  "FAILED",
];

const EXAMPLE_ALERT =
  "Checkout outage: payments are captured but orders are not created. Last 15 minutes affected.";

export function IncidentsPage() {
  const { hasRole } = useAuth();
  const navigate = useNavigate();
  const canStart = hasRole("OPERATOR", "ADMIN");

  const [alert, setAlert] = useState("");
  const [statusFilter, setStatusFilter] = useState<RunStatus | "ALL">("ALL");
  const [offset, setOffset] = useState(0);

  const runs = useQuery({
    queryKey: ["runs", statusFilter, offset],
    queryFn: () =>
      runsApi.listRuns({
        status: statusFilter === "ALL" ? undefined : statusFilter,
        limit: PAGE_SIZE,
        offset,
      }),
    placeholderData: keepPreviousData,
  });

  const startMutation = useMutation({
    mutationFn: (text: string) => runsApi.startIncident(text),
    onSuccess: (run) => {
      toast.success(`Incident started: ${run.run_id}`);
      navigate(`/incidents/${run.run_id}`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const total = runs.data?.total ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Incidents"
        description="Start an investigation and follow the agent from triage to recovery."
      />

      <Card>
        <CardContent className="pt-4">
          {startMutation.isPending ? (
            <InvestigationOverlay />
          ) : canStart ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Siren className="size-4" />
                Start an incident
              </div>
              <Textarea
                placeholder={EXAMPLE_ALERT}
                value={alert}
                onChange={(e) => setAlert(e.target.value)}
                rows={3}
              />
              <div className="flex items-center justify-between gap-2">
                <p className="text-muted-foreground text-xs">
                  The agent investigates in the background — you can watch it
                  live.
                </p>
                <Button
                  onClick={() => startMutation.mutate(alert.trim())}
                  disabled={!alert.trim() || startMutation.isPending}
                >
                  {startMutation.isPending ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <Play />
                  )}
                  Start investigation
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-muted-foreground text-sm">
              Your role is read-only. Ask an OPERATOR or ADMIN to start an
              incident.
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <div className="text-muted-foreground text-sm">
          {runs.isLoading ? "Loading…" : `${total} run${total === 1 ? "" : "s"}`}
        </div>
        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value as RunStatus | "ALL");
            setOffset(0);
          }}
        >
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            {RUN_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status.replace("_", " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {runs.isError ? (
        <ErrorAlert title="Could not load incidents" error={runs.error} />
      ) : runs.isLoading && !runs.data ? (
        <TableSkeleton columns={5} rows={8} />
      ) : runs.data && runs.data.items.length === 0 ? (
        <EmptyState
          icon={<Siren className="size-10" />}
          title="No incidents found"
          description={
            statusFilter === "ALL"
              ? "Start one above to watch the agent work."
              : "No runs match this status filter."
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Run</TableHead>
                <TableHead>Alert</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current step</TableHead>
                <TableHead>Started by</TableHead>
                <TableHead className="text-right">Started</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {runs.data?.items.map((run) => (
                <TableRow key={run.run_id}>
                  <TableCell>
                    <Link
                      to={`/incidents/${run.run_id}`}
                      className="text-primary font-mono text-xs hover:underline"
                    >
                      {run.run_id}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-80">
                    <span className="block truncate" title={run.alert}>
                      {run.alert}
                    </span>
                  </TableCell>
                  <TableCell>
                    <RunStatusBadge status={run.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs">
                    {run.current_step ? (
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {run.current_step}
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs">
                    {run.started_by ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-right text-xs tabular-nums">
                    {fmtDateTime(run.created_at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Pagination
        total={total}
        limit={PAGE_SIZE}
        offset={offset}
        onChange={setOffset}
      />
    </div>
  );
}
