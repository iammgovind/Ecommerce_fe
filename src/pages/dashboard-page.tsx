import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Activity,
  CircleDollarSign,
  ExclamationMark,
  Rocket,
  ScrollText,
  ShoppingCart,
  Siren,
} from "lucide-react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorAlert } from "@/components/shared/error-alert";
import { PageHeader } from "@/components/shared/page-header";
import { RunStatusBadge } from "@/components/shared/run-status-badge";
import { StatCard } from "@/components/shared/stat-card";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import * as dataApi from "@/api/data";
import * as runsApi from "@/api/runs";
import { fmtDateTime, fmtNumber, fmtTime } from "@/lib/format";

const PAYMENT_STATUS_TONE: Record<
  string,
  "default" | "secondary" | "success" | "warning" | "destructive" | "info"
> = {
  SUCCEEDED: "success",
  PENDING: "warning",
  FAILED: "destructive",
  REFUNDED: "info",
};

export function DashboardPage() {
  const summary = useQuery({
    queryKey: ["summary"],
    queryFn: dataApi.getSummary,
  });

  const recentRuns = useQuery({
    queryKey: ["runs", "recent"],
    queryFn: () => runsApi.listRuns({ limit: 5 }),
  });

  const totals = summary.data?.totals;
  const series = summary.data?.series ?? [];
  const paymentsByStatus = Object.entries(
    summary.data?.payments_by_status ?? {}
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Checkout health at a glance · data as of ${
          summary.data ? fmtDateTime(summary.data.as_of) : "…"
        }`}
        actions={
          <Button asChild>
            <Link to="/incidents">
              <Siren />
              New incident
            </Link>
          </Button>
        }
      />

      {summary.isError ? (
        <ErrorAlert title="Could not load dashboard data" error={summary.error} />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Payments"
          icon={<CircleDollarSign className="size-3.5" />}
          value={
            summary.isLoading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              fmtNumber(totals?.payments)
            )
          }
        />
        <StatCard
          label="Orders"
          icon={<ShoppingCart className="size-3.5" />}
          value={
            summary.isLoading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              fmtNumber(totals?.orders)
            )
          }
        />
        <StatCard
          label="Events"
          icon={<Activity className="size-3.5" />}
          value={
            summary.isLoading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              fmtNumber(totals?.events)
            )
          }
        />
        <StatCard
          label="Log lines"
          icon={<ScrollText className="size-3.5" />}
          value={
            summary.isLoading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              fmtNumber(totals?.logs)
            )
          }
        />
        <StatCard
          label="Deployments"
          icon={<Rocket className="size-3.5" />}
          value={
            summary.isLoading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              fmtNumber(totals?.deployments)
            )
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-primary/20 from-accent/50 via-card to-card bg-gradient-to-br lg:col-span-2">
          <CardHeader>
            <CardTitle>Traffic</CardTitle>
            <CardDescription>
              Captured payments, created orders and dead-lettered events over
              the incident window.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={series}
                  margin={{ top: 4, right: 8, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="bucket_start"
                    tickFormatter={(v: string) => fmtTime(v)}
                    stroke="var(--border)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={32}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke="var(--border)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    labelFormatter={(v) => fmtDateTime(String(v))}
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      fontSize: 12,
                    }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="orders_created"
                    name="Orders created"
                    fill="var(--glow)"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="payments_captured"
                    name="Payments captured"
                    fill="var(--glow-light)"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={28}
                  />
                  <Line
                    dataKey="events_dead_lettered"
                    name="Dead-lettered"
                    type="monotone"
                    stroke="var(--glow-bright)"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Latest release</CardTitle>
            <CardDescription>
              The most recent deployment and errors observed since.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {summary.data?.latest_deployment ? (
              <>
                <div className="flex items-start gap-3">
                  <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                    <Rocket className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold">
                        {summary.data.latest_deployment.service}
                      </span>
                      <Badge variant="secondary" className="font-mono">
                        {summary.data.latest_deployment.version}
                      </Badge>
                    </div>
                    <div className="text-muted-foreground text-xs">
                      {fmtDateTime(
                        summary.data.latest_deployment.deployed_at
                      )}
                    </div>
                    <p className="text-muted-foreground mt-1.5 text-sm">
                      {summary.data.latest_deployment.summary}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                    Errors since deploy
                  </div>
                  {summary.data.errors_since_latest_deployment.length === 0 ? (
                    <div className="text-success text-sm">
                      No errors observed.
                    </div>
                  ) : (
                    <ul className="space-y-1.5">
                      {summary.data.errors_since_latest_deployment.map(
                        (item) => (
                          <li
                            key={item.service}
                            className="flex items-center justify-between gap-2 text-sm"
                          >
                            <span className="text-warning flex min-w-0 items-center gap-1.5">
                              <ExclamationMark className="size-3.5 shrink-0" />
                              <span className="truncate">{item.service}</span>
                            </span>
                            <Badge variant="destructive" className="tabular-nums">
                              {fmtNumber(item.count)}
                            </Badge>
                          </li>
                        )
                      )}
                    </ul>
                  )}
                </div>
              </>
            ) : (
              <div className="text-muted-foreground text-sm">
                No deployments recorded yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle>Recent incidents</CardTitle>
              <CardDescription>
                Latest agent runs on the checkout pipeline.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/incidents">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentRuns.isLoading ? (
              <TableSkeleton columns={4} rows={5} />
            ) : recentRuns.isError ? (
              <ErrorAlert
                title="Could not load incidents"
                error={recentRuns.error}
              />
            ) : recentRuns.data?.items.length === 0 ? (
              <EmptyState
                icon={<Siren className="size-10" />}
                title="No incidents yet"
                description="Start an incident and watch the agent triage it live."
                action={
                  <Button asChild>
                    <Link to="/incidents">Start incident</Link>
                  </Button>
                }
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Run</TableHead>
                    <TableHead>Alert</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Started</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentRuns.data?.items.map((run) => (
                    <TableRow key={run.run_id}>
                      <TableCell>
                        <Link
                          to={`/incidents/${run.run_id}`}
                          className="text-primary font-mono text-xs hover:underline"
                        >
                          {run.run_id}
                        </Link>
                      </TableCell>
                      <TableCell className="max-w-72">
                        <span className="block truncate">{run.alert}</span>
                      </TableCell>
                      <TableCell>
                        <RunStatusBadge status={run.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground text-right tabular-nums">
                        {fmtDateTime(run.created_at)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payments by status</CardTitle>
            <CardDescription>Distribution across all payments.</CardDescription>
          </CardHeader>
          <CardContent>
            {paymentsByStatus.length === 0 ? (
              <div className="text-muted-foreground text-sm">
                No payment data yet.
              </div>
            ) : (
              <ul className="space-y-2">
                {paymentsByStatus.map(([status, count]) => (
                  <li
                    key={status}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <Badge
                      variant={PAYMENT_STATUS_TONE[status] ?? "secondary"}
                    >
                      {status}
                    </Badge>
                    <span className="font-medium tabular-nums">
                      {fmtNumber(count)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
