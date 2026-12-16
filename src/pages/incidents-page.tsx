import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { LoaderCircle, Play, Siren } from "lucide-react";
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
          {canStart ? (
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
