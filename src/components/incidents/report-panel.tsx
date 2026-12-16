import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { NotReady } from "@/components/shared/not-ready";
import {
  Brain,
  CircleDollarSign,
  ClipboardCheck,
  MessagesSquare,
  Users,
} from "lucide-react";
import { fmtDateTime, fmtMoney, fmtNumber } from "@/lib/format";
import type { Report } from "@/api/types";

const PRIORITY_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "warning" | "info"
> = {
  P1: "destructive",
  P2: "warning",
  P3: "info",
};

function Timeline({
  items,
  minutes,
}: {
  items: { at: string; event: string }[];
  minutes: Record<string, number | null | undefined>;
}) {
  const phases = Object.entries(minutes).filter(
    (entry): entry is [string, number] => typeof entry[1] === "number",
  );
  return (
    <div className="space-y-2">
      {phases.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {phases.map(([key, value]) => (
            <span
              key={key}
              className="bg-muted rounded px-2 py-0.5 text-[11px] tabular-nums"
            >
              {key.replace(/_/g, " ")}: {value} min
            </span>
          ))}
        </div>
      ) : null}
      <ol className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex gap-2 text-sm">
            <span className="text-muted-foreground mt-1.5 size-1.5 shrink-0 rounded-full bg-current" />
            <div className="min-w-0">
              <div className="text-xs tabular-nums">{fmtDateTime(item.at)}</div>
              <span className="text-muted-foreground">{item.event}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ReportPanel({
  data,
  isLoading,
  error,
}: {
  data: Report | undefined;
  isLoading: boolean;
  error: unknown;
}) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  if (error) {
    return (
      <NotReady
        title="The report is not available yet"
        description="It is generated when the run is finalized."
      />
    );
  }
  if (!data) {
    return (
      <NotReady
        title="The report is not available yet"
        description="It is generated when the run is finalized."
      />
    );
  }

  const beforeAfterKeys = [
    ...new Set([...Object.keys(data.before_after.before), ...Object.keys(data.before_after.after)]),
  ].sort();

  return (
    <div className="space-y-4">
      <div className="rounded-md border p-4">
        <div className="text-muted-foreground text-xs">
          Generated {fmtDateTime(data.generated_at)}
        </div>
        <h3 className="mt-1 text-lg font-semibold">{data.headline}</h3>
        <p className="text-muted-foreground mt-1 text-sm">
          {data.executive_summary}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <Badge variant="secondary">Root cause</Badge>
          <span>{data.root_cause}</span>
          <span className="text-muted-foreground text-xs tabular-nums">
            confidence {Math.round(data.root_cause_confidence * 100)}%
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-4 text-sm">
            <div className="text-muted-foreground flex items-center gap-1 text-xs">
              <Users className="size-3.5" /> Customers recovered
            </div>
            <div className="mt-0.5 text-xl font-semibold tabular-nums">
              {fmtNumber(data.recovery.customers_recovered)}
            </div>
            <div className="text-muted-foreground text-xs">
              {fmtNumber(data.recovery.customers_open)} still open
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-sm">
            <div className="text-muted-foreground text-xs">Orders created</div>
            <div className="mt-0.5 text-xl font-semibold tabular-nums">
              {fmtNumber(data.recovery.orders_created.payments)}
            </div>
            <div className="text-muted-foreground text-xs">
              {fmtMoney(data.recovery.orders_created.amount_inr)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-sm">
            <div className="text-muted-foreground flex items-center gap-1 text-xs">
              <CircleDollarSign className="size-3.5" /> Refunds issued
            </div>
            <div className="mt-0.5 text-xl font-semibold tabular-nums">
              {fmtNumber(data.recovery.refunds_issued.payments)}
            </div>
            <div className="text-muted-foreground text-xs">
              {fmtMoney(data.recovery.refunds_issued.amount_inr)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-sm">
            <div className="text-muted-foreground flex items-center gap-1 text-xs">
              <MessagesSquare className="size-3.5" /> Notified
            </div>
            <div className="mt-0.5 text-xl font-semibold tabular-nums">
              {fmtNumber(data.recovery.customers_notified)}
            </div>
            <div className="text-muted-foreground mt-0.5 truncate text-xs">
              ticket {data.recovery.ticket.incident_ref} ·{" "}
              {data.recovery.ticket.status}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-4 pt-4">
            <div className="text-xs font-medium tracking-wide uppercase">
              Incident story
            </div>
            <Timeline
              items={data.story_timeline}
              minutes={data.story_minutes}
            />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 pt-4">
            <div className="text-xs font-medium tracking-wide uppercase">
              Agent timeline
            </div>
            <Timeline
              items={data.agent_timeline}
              minutes={data.agent_minutes}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 pt-4">
            <div className="text-xs font-medium tracking-wide uppercase">
              Before / after
            </div>
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead className="text-right">Before</TableHead>
                    <TableHead className="text-right">After</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {beforeAfterKeys.map((key) => (
                    <TableRow key={key}>
                      <TableCell className="font-mono text-xs">{key}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {data.before_after.before[key] ?? 0}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {data.before_after.after[key] ?? 0}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(data.safety).map(([key, value]) => (
                <Badge
                  key={key}
                  variant={
                    value === true
                      ? "success"
                      : value === false
                        ? "destructive"
                        : "secondary"
                  }
                  className="font-mono text-[11px]"
                >
                  {key}: {String(value)}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 pt-4">
            <div className="text-xs font-medium tracking-wide uppercase">
              Approvals
            </div>
            {data.approvals.length === 0 ? (
              <div className="text-muted-foreground text-sm">
                No approval decisions recorded.
              </div>
            ) : (
              <ul className="space-y-2">
                {data.approvals.map((approval, index) => (
                  <li
                    key={index}
                    className="flex items-start justify-between gap-2 rounded-md border p-2.5 text-sm"
                  >
                    <div>
                      <Badge
                        variant={
                          approval.decision === "APPROVED"
                            ? "success"
                            : "destructive"
                        }
                      >
                        {approval.decision}
                      </Badge>
                      <span className="text-muted-foreground ml-2 text-xs">
                        plan v{approval.plan_version} by {approval.by}
                      </span>
                      {approval.comment ? (
                        <p className="text-muted-foreground mt-1 text-xs">
                          “{approval.comment}”
                        </p>
                      ) : null}
                    </div>
                    <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                      {fmtDateTime(approval.at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="text-xs font-medium tracking-wide uppercase">
              Hypotheses
            </div>
            <ul className="space-y-1">
              {data.hypotheses.map((item) => (
                <li key={item.id} className="flex items-start gap-2 text-sm">
                  <Badge
                    variant={
                      item.verdict === "SUPPORTED"
                        ? "success"
                        : item.verdict === "REJECTED"
                          ? "destructive"
                          : "secondary"
                    }
                    className="mt-0.5 shrink-0 font-mono text-[10px]"
                  >
                    {item.id}
                  </Badge>
                  <span className="text-muted-foreground min-w-0">
                    {item.statement}{" "}
                    <span className="text-xs">
                      ({Math.round(item.confidence * 100)}%)
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
          <ClipboardCheck className="size-3.5" />
          Recommendations
        </div>
        <div className="space-y-2">
          {data.recommendations.map((item) => (
            <div key={item.id} className="rounded-md border p-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Badge
                  variant={PRIORITY_VARIANT[item.priority] ?? "secondary"}
                >
                  {item.priority}
                </Badge>
                <span className="font-medium">{item.title}</span>
                <span className="text-muted-foreground ml-auto text-xs">
                  owner: {item.owner}
                </span>
              </div>
              <p className="text-muted-foreground mt-1 text-xs">{item.why}</p>
              <div className="text-muted-foreground mt-1.5 flex flex-wrap gap-2 text-[11px]">
                {item.citations.map((citation) => (
                  <span key={citation.doc_id + citation.section}>
                    {citation.doc_id} · {citation.section} · {citation.source}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-muted/60 flex items-start gap-2 rounded-md border p-3 text-sm">
        <Brain className="text-info mt-0.5 size-4 shrink-0" />
        <div>
          <span className="font-medium">Memory:</span>{" "}
          <span className="text-muted-foreground">{data.memory.note}</span>
        </div>
      </div>
    </div>
  );
}
