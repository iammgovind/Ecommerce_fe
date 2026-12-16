import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BucketBadge } from "@/components/incidents/bucket-badge";
import { JsonView } from "@/components/shared/json-view";
import { NotReady } from "@/components/shared/not-ready";
import {
  BookOpen,
  Check,
  ExclamationMark,
  FlaskConical,
  KeyRound,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import { fmtMoney, fmtNumber, truncateMiddle } from "@/lib/format";
import type { Plan } from "@/api/types";

const PLAN_STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "success" | "warning" | "destructive"
> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "destructive",
  SUPERSEDED: "secondary",
};

function KeyValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}

export function PlanPanel({
  data,
  isLoading,
  error,
}: {
  data: Plan | undefined;
  isLoading: boolean;
  error: unknown;
}) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  if (error) {
    return (
      <NotReady
        title="The plan is not available yet"
        description="The agent drafts it after the reconciliation pass."
      />
    );
  }
  if (!data) {
    return (
      <NotReady
        title="The plan is not available yet"
        description="The agent drafts it after the reconciliation pass."
      />
    );
  }

  const hasEdits = Object.keys(data.edits).length > 0;
  const canary = data.canary_dry_run;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-md border p-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">Plan v{data.version}</span>
            <Badge variant={PLAN_STATUS_VARIANT[data.status]}>
              {data.status}
            </Badge>
          </div>
          <div className="text-muted-foreground mt-1 text-xs">
            root cause: {data.root_cause}
          </div>
        </div>
        <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <KeyRound className="size-3.5" />
          <span className="font-mono">{truncateMiddle(data.hash, 10)}</span>
        </div>
      </div>

      {data.warnings && data.warnings.length > 0 ? (
        <div className="border-warning/40 bg-warning/10 rounded-md border p-3 text-sm">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
            <ExclamationMark className="size-3.5" />
            Warnings
          </div>
          <ul className="list-inside list-disc space-y-1">
            {data.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-2 pt-4">
            <div className="text-xs font-medium tracking-wide uppercase">
              Summary
            </div>
            <p className="text-sm">{data.summary}</p>
            <p className="text-muted-foreground text-sm">{data.narrative}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-2 pt-4">
            <div className="text-xs font-medium tracking-wide uppercase">
              Totals
            </div>
            <KeyValue
              label="Payments"
              value={`${fmtNumber(data.totals.payments)} · ${fmtMoney(data.totals.amount_inr)}`}
            />
            <KeyValue
              label="Replay"
              value={`${fmtNumber(data.totals.replay.payments)} · ${fmtMoney(data.totals.replay.amount_inr)}`}
            />
            <KeyValue
              label="Refund"
              value={`${fmtNumber(data.totals.refund.payments)} · ${fmtMoney(data.totals.refund.amount_inr)}`}
            />
            <KeyValue
              label="Duplicate events acknowledged"
              value={fmtNumber(data.totals.duplicate_events_acknowledged)}
            />
            <div className="border-t pt-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Limits</span>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-xs tabular-nums">
                    ≤{fmtNumber(data.limits.max_payments)} pay ·{" "}
                    {fmtMoney(data.limits.max_amount_inr)}
                  </span>
                  <Badge
                    variant={data.limits.within_limits ? "success" : "destructive"}
                  >
                    {data.limits.within_limits ? "within limits" : "exceeds limits"}
                  </Badge>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
          Transform
        </div>
        {data.transform ? (
          <span className="bg-muted rounded px-2 py-1 font-mono text-xs">
            {data.transform}
          </span>
        ) : (
          <span className="text-muted-foreground text-xs">none</span>
        )}
      </div>

      <div className="space-y-3">
        <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
          <ListChecks className="size-3.5" />
          Steps
        </div>
        {data.steps.map((step) => (
          <Card key={step.step}>
            <CardContent className="space-y-3 pt-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="bg-primary/10 text-primary flex size-6 items-center justify-center rounded-full text-xs">
                  {step.step}
                </span>
                <span className="font-medium">{step.title}</span>
                <Badge variant="outline" className="font-mono text-[11px]">
                  {step.tool}
                </Badge>
                {step.dry_run_first ? (
                  <Badge variant="info" className="text-[11px]">
                    <FlaskConical className="size-3" />
                    dry-run first
                  </Badge>
                ) : null}
              </div>
              {step.batches.map((batch, index) => {
                const shown = batch.payment_ids.slice(0, 4);
                const rest = batch.payment_ids.length - shown.length;
                return (
                  <div key={index} className="rounded-md border p-3">
                    <div className="text-muted-foreground mb-1.5 text-xs">
                      Batch {index + 1} · {fmtNumber(batch.payment_ids.length)}{" "}
                      payments
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {shown.map((id) => (
                        <span
                          key={id}
                          className="bg-muted rounded px-1.5 py-0.5 font-mono text-[11px]"
                        >
                          {id}
                        </span>
                      ))}
                      {rest > 0 ? (
                        <span className="text-muted-foreground px-1 py-0.5 text-[11px]">
                          +{rest} more
                        </span>
                      ) : null}
                    </div>
                    <JsonView
                      value={batch.arguments}
                      maxHeight="max-h-32"
                      className="mt-2"
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>

      {data.safeguards.length > 0 ? (
        <div>
          <div className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
            <ShieldCheck className="size-3.5" />
            Safeguards
          </div>
          <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
            {data.safeguards.map((safeguard) => (
              <li key={safeguard} className="flex items-start gap-2">
                <Check className="text-success mt-0.5 size-3.5 shrink-0" />
                {safeguard}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {data.not_touched.length > 0 ? (
        <div>
          <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
            Left alone
          </div>
          <div className="space-y-2">
            {data.not_touched.map((item) => (
              <div key={item.bucket} className="rounded-md border p-3 text-sm">
                <div className="flex flex-wrap items-center gap-3">
                  <BucketBadge bucket={item.bucket} />
                  <span className="tabular-nums">
                    {fmtNumber(item.payments)} payments ·{" "}
                    {fmtMoney(item.amount_inr)}
                  </span>
                  <span className="text-muted-foreground flex-1 text-xs">
                    {item.reason}
                  </span>
                </div>
                {item.payment_ids && item.payment_ids.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {item.payment_ids.slice(0, 12).map((id) => (
                      <span
                        key={id}
                        className="bg-muted rounded px-1.5 py-0.5 font-mono text-[11px]"
                      >
                        {id}
                      </span>
                    ))}
                    {item.payment_ids.length > 12 ? (
                      <span className="text-muted-foreground px-1 py-0.5 text-[11px]">
                        +{item.payment_ids.length - 12} more
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {data.risks.length > 0 ? (
        <div>
          <div className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
            <ShieldCheck className="size-3.5" />
            Risks &amp; mitigations
          </div>
          <div className="space-y-2">
            {data.risks.map((risk, index) => (
              <div key={index} className="rounded-md border p-3 text-sm">
                <div className="font-medium">{risk.risk}</div>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {risk.mitigation}
                </p>
                <div className="text-muted-foreground mt-1.5 flex items-center gap-1 text-[11px]">
                  <BookOpen className="size-3" />
                  <span className="font-mono">{risk.citation.doc_id}</span>
                  <span>·</span>
                  <span>{risk.citation.section}</span>
                  <span>·</span>
                  <span>{risk.citation.source}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {canary && (canary.replay || canary.refund) ? (
        <div>
          <div className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
            <FlaskConical className="size-3.5" />
            Canary dry-run
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {canary.replay ? (
              <div className="rounded-md border p-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  Replay canary
                  <Badge
                    variant={
                      canary.replay.checks.every((c) => c.passed)
                        ? "success"
                        : "destructive"
                    }
                  >
                    {canary.replay.checks.every((c) => c.passed)
                      ? "passed"
                      : "failed"}
                  </Badge>
                </div>
                <div className="text-muted-foreground mt-1 space-y-0.5 font-mono text-[11px]">
                  <div>payment {canary.replay.payment_id}</div>
                  <div>event {canary.replay.event_id}</div>
                  <div>attempt {canary.replay.first_attempt}</div>
                  <div>outcome {canary.replay.outcome}</div>
                </div>
                <ul className="mt-2 space-y-1">
                  {canary.replay.checks.map((check) => (
                    <li key={check.name} className="text-xs">
                      <Badge
                        variant={check.passed ? "success" : "destructive"}
                        className="mr-1.5"
                      >
                        {check.passed ? "✓" : "✗"}
                      </Badge>
                      {check.name}
                      {check.detail ? (
                        <span className="text-muted-foreground">
                          {" "}
                          — {check.detail}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {canary.refund ? (
              <div className="rounded-md border p-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  Refund canary
                  <Badge
                    variant={
                      canary.refund.checks.every((c) => c.passed)
                        ? "success"
                        : "destructive"
                    }
                  >
                    {canary.refund.checks.every((c) => c.passed)
                      ? "passed"
                      : "failed"}
                  </Badge>
                </div>
                <div className="text-muted-foreground mt-1 space-y-0.5 font-mono text-[11px]">
                  <div>payment {canary.refund.payment_id}</div>
                  <div>outcome {canary.refund.outcome}</div>
                </div>
                <ul className="mt-2 space-y-1">
                  {canary.refund.checks.map((check) => (
                    <li key={check.name} className="text-xs">
                      <Badge
                        variant={check.passed ? "success" : "destructive"}
                        className="mr-1.5"
                      >
                        {check.passed ? "✓" : "✗"}
                      </Badge>
                      {check.name}
                      {check.detail ? (
                        <span className="text-muted-foreground">
                          {" "}
                          — {check.detail}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {data.concerns.length > 0 ? (
        <div>
          <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
            Concerns
          </div>
          <ul className="list-inside list-disc space-y-1 text-sm">
            {data.concerns.map((concern) => (
              <li key={concern}>{concern}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {hasEdits ? (
        <div>
          <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
            Applied edits
          </div>
          <JsonView value={data.edits} maxHeight="max-h-40" />
        </div>
      ) : null}
    </div>
  );
}
