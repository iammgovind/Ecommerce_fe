import { useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  Bell,
  Bot,
  Brain,
  CircleCheck,
  CircleX,
  Clock,
  Coins,
  FlaskConical,
  KeyRound,
  LoaderCircle,
  RefreshCw,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { ErrorAlert } from "@/components/shared/error-alert";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { useAuth } from "@/hooks/use-auth";
import * as miscApi from "@/api/misc";
import { listRuns } from "@/api/runs";
import { BUCKETS, type AnswerKey, type EvalCheck, type Metrics } from "@/api/types";
import { fmtDateTime, fmtMoney, fmtNumber } from "@/lib/format";

const CHECK_VARIANT: Record<EvalCheck["status"], "success" | "destructive" | "secondary"> = {
  PASS: "success",
  FAIL: "destructive",
  SKIP: "secondary",
};

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: typeof Activity;
  label: string;
  value: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <Card className="border-primary/20 from-accent/80 via-card to-card bg-gradient-to-br shadow-[0_12px_32px_-18px_var(--glow)]">
      <CardContent className="flex items-start gap-3 p-4">
        <div className="bg-primary/15 text-primary flex size-8 shrink-0 items-center justify-center rounded-md">
          <Icon className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="text-accent-foreground/80 text-xs">{label}</p>
          <p className="text-primary text-lg font-semibold tabular-nums">{value}</p>
          {sub ? <p className="text-muted-foreground text-[11px]">{sub}</p> : null}
        </div>
      </CardContent>
    </Card>
  );
}

function KVCard({
  title,
  icon: Icon,
  entries,
}: {
  title: string;
  icon: typeof Activity;
  entries: [string, ReactNode][];
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Icon className="text-muted-foreground size-4" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {entries.length === 0 ? (
          <p className="text-muted-foreground text-sm">No data yet.</p>
        ) : (
          entries.map(([key, value]) => (
            <div
              key={key}
              className="flex items-baseline justify-between gap-4 text-sm"
            >
              <span className="text-muted-foreground min-w-0 truncate">{key}</span>
              <span className="font-medium tabular-nums">{value}</span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function ToolCallsCard({ metrics }: { metrics: Metrics }) {
  const rows = Object.entries(metrics.tool_calls.by_tool);
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Zap className="text-muted-foreground size-4" />
          Tool calls
        </CardTitle>
        <CardDescription>
          {fmtNumber(metrics.tool_calls.total)} calls · {fmtNumber(metrics.tool_calls.errors)} errors
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-muted-foreground text-sm">No tool calls recorded.</p>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tool</TableHead>
                  <TableHead className="text-right">Calls</TableHead>
                  <TableHead className="text-right">Errors</TableHead>
                  <TableHead className="text-right">Avg ms</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(([tool, stats]) => (
                  <TableRow key={tool}>
                    <TableCell className="font-mono text-xs">{tool}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {fmtNumber(stats.calls)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      <span className={stats.errors > 0 ? "text-destructive" : ""}>
                        {fmtNumber(stats.errors)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {fmtNumber(stats.avg_ms)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AnswerKeyCard({ answerKey }: { answerKey: AnswerKey }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <CircleCheck className="size-4 text-emerald-500" />
          Answer key
        </CardTitle>
        <CardDescription>
          What a correct investigation must find · window starts{" "}
          {fmtDateTime(answerKey.window_start)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="bg-muted/60 rounded-md border p-3">
          <p className="text-muted-foreground mb-1 text-xs">Root cause</p>
          <p className="font-medium">{answerKey.root_cause}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <p className="text-muted-foreground text-xs">Needs recovery</p>
            <p className="font-semibold tabular-nums">
              {fmtNumber(answerKey.customers_needing_recovery)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Duplicate events</p>
            <p className="font-semibold tabular-nums">
              {fmtNumber(answerKey.duplicate_events_for_replayable_payments)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Baseline</p>
            <p className="font-semibold tabular-nums">
              {fmtNumber(answerKey.baseline.orders)} orders ·{" "}
              {fmtNumber(answerKey.baseline.refunded_payments)} refunded
            </p>
          </div>
        </div>
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bucket</TableHead>
                <TableHead className="text-right">Count</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {BUCKETS.map((bucket) => (
                <TableRow key={bucket}>
                  <TableCell className="text-xs">{bucket}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {fmtNumber(answerKey.counts[bucket])}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {fmtMoney(answerKey.amounts_inr[bucket])}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {answerKey.rejected_hypotheses.length > 0 ? (
          <div>
            <p className="text-muted-foreground mb-1 text-xs">
              Hypotheses that must be rejected
            </p>
            <ul className="text-muted-foreground list-disc space-y-0.5 pl-5">
              {answerKey.rejected_hypotheses.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function MetricsPage() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole("ADMIN");

  const metrics = useQuery({
    queryKey: ["metrics"],
    queryFn: miscApi.getMetrics,
    refetchInterval: 30_000,
  });

  const answerKey = useQuery({
    queryKey: ["answer-key"],
    queryFn: miscApi.getAnswerKey,
  });

  const runs = useQuery({
    queryKey: ["runs", "picker"],
    queryFn: () => listRuns({ limit: 50 }),
  });

  const [selectedRun, setSelectedRun] = useState("");
  const [evaluatedRun, setEvaluatedRun] = useState("");

  useEffect(() => {
    if (!selectedRun && runs.data?.items.length) {
      setSelectedRun(runs.data.items[0].run_id);
    }
  }, [runs.data, selectedRun]);

  const evaluation = useQuery({
    queryKey: ["evaluation", evaluatedRun],
    queryFn: () => miscApi.evaluateRun(evaluatedRun),
    enabled: evaluatedRun.length > 0,
    retry: false,
  });

  if (metrics.isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Metrics" description="Agent health and resolution quality." />
        <ErrorAlert title="Could not load metrics" error={metrics.error} />
      </div>
    );
  }

  const m = metrics.data;
  const totalKeys = m ? Object.values(m.idempotency.keys_by_action).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Metrics"
        description="Numbers about the agent, computed from stored records."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => metrics.refetch()}
            disabled={metrics.isFetching}
          >
            <RefreshCw className={metrics.isFetching ? "animate-spin" : ""} />
            Refresh
          </Button>
        }
      />

      {!m ? (
        <TableSkeleton columns={6} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <StatCard
              icon={Activity}
              label="Runs"
              value={fmtNumber(m.runs.total)}
              sub={`${m.runs.failed} failed · ${m.runs.stopped} stopped`}
            />
            <StatCard
              icon={Coins}
              label="Recovered"
              value={fmtNumber(m.recovery.customers_recovered)}
              sub={fmtMoney(m.recovery.amount_inr)}
            />
            <StatCard
              icon={Zap}
              label="Tool calls"
              value={fmtNumber(m.tool_calls.total)}
              sub={`${m.tool_calls.errors} errors`}
            />
            <StatCard
              icon={Bell}
              label="Notifications"
              value={fmtNumber(m.notifications)}
            />
            <StatCard
              icon={Brain}
              label="Lessons in memory"
              value={fmtNumber(m.memory.lessons)}
            />
            <StatCard
              icon={KeyRound}
              label="Idempotency keys"
              value={fmtNumber(totalKeys)}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <KVCard
              title="Runs by status"
              icon={Activity}
              entries={Object.entries(m.runs.by_status).map(([status, count]) => [
                status,
                <span key={status}>
                  <Badge variant="secondary" className="mr-2">
                    {status}
                  </Badge>
                  {fmtNumber(count)}
                </span>,
              ])}
            />
            <KVCard
              title="Stage timing"
              icon={Clock}
              entries={Object.entries(m.timing_seconds).map(([stage, seconds]) => [
                stage,
                seconds === null ? "—" : `${fmtNumber(seconds)} s`,
              ])}
            />
            <KVCard
              title="Agent events"
              icon={Bot}
              entries={Object.entries(m.agent)}
            />
            <KVCard
              title="Approvals"
              icon={FlaskConical}
              entries={Object.entries(m.approvals)}
            />
            <KVCard
              title="Idempotency by action"
              icon={KeyRound}
              entries={Object.entries(m.idempotency.keys_by_action)}
            />
            <KVCard
              title="LLM"
              icon={Bot}
              entries={Object.entries(m.llm).map(([key, value]) => [
                key,
                value === null ? "—" : fmtNumber(value as number),
              ])}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <ToolCallsCard metrics={m} />
            {answerKey.data ? <AnswerKeyCard answerKey={answerKey.data} /> : null}
          </div>

          {isAdmin ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FlaskConical className="text-muted-foreground size-4" />
                  Run evaluation
                </CardTitle>
                <CardDescription>
                  Check a run against the answer key and safety rules (ADMIN only).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-end gap-3">
                  <div className="space-y-1">
                    <label className="text-muted-foreground text-xs">Run</label>
                    <Select value={selectedRun} onValueChange={setSelectedRun}>
                      <SelectTrigger className="w-56 font-mono text-xs">
                        <SelectValue placeholder="Select a run" />
                      </SelectTrigger>
                      <SelectContent>
                        {runs.data?.items.map((run) => (
                          <SelectItem key={run.run_id} value={run.run_id}>
                            {run.run_id} · {run.status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={() => setEvaluatedRun(selectedRun)}
                    disabled={!selectedRun || evaluation.isLoading}
                  >
                    {evaluation.isLoading ? (
                      <LoaderCircle className="animate-spin" />
                    ) : (
                      <CircleCheck />
                    )}
                    Evaluate
                  </Button>
                </div>

                {evaluation.isError ? (
                  <ErrorAlert title="Evaluation failed" error={evaluation.error} />
                ) : evaluation.data ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={evaluation.data.ok ? "success" : "destructive"}
                        className="px-3 py-1 text-sm"
                      >
                        {evaluation.data.ok ? (
                          <CircleCheck />
                        ) : (
                          <CircleX />
                        )}
                        {evaluation.data.ok ? "PASSED" : "FAILED"}
                      </Badge>
                      <span className="text-muted-foreground text-sm">
                        {evaluation.data.passed} passed · {evaluation.data.failed} failed ·{" "}
                        {evaluation.data.skipped} skipped · run status{" "}
                        <Badge variant="secondary">{evaluation.data.run_status}</Badge>
                      </span>
                    </div>
                    <div className="overflow-x-auto rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Check</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Expected</TableHead>
                            <TableHead>Actual</TableHead>
                            <TableHead>Detail</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {evaluation.data.checks.map((check) => (
                            <TableRow key={check.id}>
                              <TableCell className="font-medium">
                                {check.name}
                              </TableCell>
                              <TableCell>
                                <Badge variant={CHECK_VARIANT[check.status]}>
                                  {check.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="max-w-48 text-xs">
                                <span
                                  className="block truncate font-mono"
                                  title={JSON.stringify(check.expected)}
                                >
                                  {JSON.stringify(check.expected)}
                                </span>
                              </TableCell>
                              <TableCell className="max-w-48 text-xs">
                                <span
                                  className="block truncate font-mono"
                                  title={JSON.stringify(check.actual)}
                                >
                                  {JSON.stringify(check.actual)}
                                </span>
                              </TableCell>
                              <TableCell className="text-muted-foreground max-w-64 text-xs">
                                {check.detail}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ) : null}
        </>
      )}
    </div>
  );
}
