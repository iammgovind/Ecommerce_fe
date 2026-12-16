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
import { CircleCheck, CircleStop, ListChecks, Wrench } from "lucide-react";
import { fmtDateTime, fmtNumber } from "@/lib/format";
import type { Bucket, Execution, ExecutionBatch } from "@/api/types";

function BatchRow({ batch }: { batch: ExecutionBatch }) {
  const outcomes = Object.entries(batch.outcomes);
  return (
    <TableRow>
      <TableCell className="font-mono text-xs tabular-nums">
        #{batch.index}
      </TableCell>
      <TableCell className="tabular-nums">{batch.size}</TableCell>
      <TableCell>
        <Badge
          variant={
            batch.status === "VERIFIED"
              ? "success"
              : batch.status === "FAILED" || batch.status === "STOPPED"
                ? "destructive"
                : batch.status === "RUNNING"
                  ? "info"
                  : "secondary"
          }
        >
          {batch.status}
        </Badge>
      </TableCell>
      <TableCell className="text-xs">
        {outcomes.length === 0 ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <span className="flex flex-wrap gap-1">
            {outcomes.map(([key, count]) => (
              <span
                key={key}
                className="bg-muted rounded px-1.5 py-0.5 font-mono text-[11px]"
              >
                {key}={count}
              </span>
            ))}
          </span>
        )}
      </TableCell>
      <TableCell>
        {batch.verified ? (
          <span className="text-success flex items-center gap-1 text-xs font-medium">
            <CircleCheck className="size-3.5" /> verified
          </span>
        ) : (
          <span className="text-muted-foreground text-xs">—</span>
        )}
      </TableCell>
    </TableRow>
  );
}

export function ExecutionPanel({
  data,
  isLoading,
  error,
}: {
  data: Execution | undefined;
  isLoading: boolean;
  error: unknown;
}) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }
  if (error) {
    return (
      <NotReady
        title="Nothing has been executed yet"
        description="Approve the plan and start the execution to see this."
      />
    );
  }
  if (!data) {
    return (
      <NotReady
        title="Nothing has been executed yet"
        description="Approve the plan and start the execution to see this."
      />
    );
  }

  const verification = data.verification;
  const verificationBuckets = verification
    ? new Set<Bucket>([
        ...(Object.keys(verification.before) as Bucket[]),
        ...(Object.keys(verification.after) as Bucket[]),
        ...(Object.keys(verification.expected) as Bucket[]),
      ])
    : new Set<Bucket>();

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-4 text-sm">
            <div className="text-muted-foreground text-xs">Actions taken</div>
            <div className="mt-0.5 text-xl font-semibold tabular-nums">
              {fmtNumber(data.totals.actions)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-sm">
            <div className="text-muted-foreground text-xs">Already done</div>
            <div className="mt-0.5 text-xl font-semibold tabular-nums">
              {fmtNumber(data.totals.already_done)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-sm">
            <div className="text-muted-foreground text-xs">Status</div>
            <div className="mt-1">
              <Badge
                variant={
                  data.run_status === "EXECUTED" ? "success" : "secondary"
                }
              >
                {data.status}
              </Badge>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-sm">
            <div className="text-muted-foreground text-xs">Incident ref</div>
            <div className="mt-0.5 truncate font-mono text-sm">
              {data.incident_ref ?? "—"}
            </div>
          </CardContent>
        </Card>
      </div>

      {data.stopped_reason ? (
        <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border p-3 text-sm">
          <CircleStop className="mt-0.5 size-4 shrink-0" />
          <div>
            <div className="font-medium">Execution stopped</div>
            <div className="text-destructive/80 text-xs">
              {data.stopped_reason}
            </div>
          </div>
        </div>
      ) : null}

      <div className="text-muted-foreground text-xs tabular-nums">
        Started {fmtDateTime(data.started_at)} · finished{" "}
        {fmtDateTime(data.finished_at)}
      </div>

      {data.steps.map((step) => (
        <div key={step.step} className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="bg-primary/10 text-primary flex size-6 items-center justify-center rounded-full text-xs">
              {step.step}
            </span>
            {step.title}
            <span className="text-muted-foreground flex items-center gap-1 text-xs font-normal">
              <Wrench className="size-3" />
              {step.tool}
            </span>
            <span className="ml-auto">
              <Badge variant="outline" className="text-xs">
                <ListChecks className="size-3" />
                {step.batches.length} batches
              </Badge>
            </span>
          </div>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Batch</TableHead>
                  <TableHead className="w-16 text-right">Size</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Outcomes</TableHead>
                  <TableHead>Verified</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {step.batches.map((batch) => (
                  <BatchRow key={batch.index} batch={batch} />
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ))}

      {verification ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            Final verification
            <Badge variant={verification.matches ? "success" : "destructive"}>
              {verification.matches ? "matches" : "mismatch"}
            </Badge>
          </div>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bucket</TableHead>
                  <TableHead className="text-right">Before</TableHead>
                  <TableHead className="text-right">Expected</TableHead>
                  <TableHead className="text-right">After</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...verificationBuckets].sort().map((bucket) => (
                  <TableRow key={bucket}>
                    <TableCell className="font-mono text-xs">{bucket}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {verification.before[bucket] ?? 0}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {verification.expected[bucket] ?? 0}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {verification.after[bucket] ?? 0}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : (
        <div className="text-muted-foreground text-xs">
          Final verification runs after the last batch completes.
        </div>
      )}
    </div>
  );
}
