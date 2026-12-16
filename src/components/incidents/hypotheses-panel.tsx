import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { NotReady } from "@/components/shared/not-ready";
import { BookOpen, Check, Lightbulb, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Hypothesis, HypothesesResponse } from "@/api/types";

const VERDICT_VARIANT: Record<
  string,
  "default" | "secondary" | "success" | "destructive"
> = {
  SUPPORTED: "success",
  REJECTED: "destructive",
  PENDING: "secondary",
};

function ConfidenceBar({ value }: { value: number }) {
  const width = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
      <div
        className="bg-chart-2 h-full rounded-full transition-all"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

function EvidenceList({
  items,
  supports,
}: {
  items: { name: string; supports: boolean; detail: string }[];
  supports: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item.name} className="flex items-start gap-1.5 text-sm">
          {supports ? (
            <Check className="text-success mt-0.5 size-4 shrink-0" />
          ) : (
            <X className="text-destructive mt-0.5 size-4 shrink-0" />
          )}
          <span className="min-w-0">
            <span className="font-medium">{item.name}</span>
            <span className="text-muted-foreground"> — {item.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function HypothesisCard({ item }: { item: Hypothesis }) {
  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-muted-foreground font-mono text-[11px]">
              {item.id}
            </div>
            <p className="text-sm font-medium">{item.statement}</p>
          </div>
          <Badge variant={VERDICT_VARIANT[item.verdict]}>
            {item.verdict}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <ConfidenceBar value={item.confidence} />
          <span className="text-muted-foreground text-xs tabular-nums">
            {Math.round(item.confidence * 100)}%
          </span>
        </div>
        {item.evidence_for.length > 0 ? (
          <div>
            <div className="text-success mb-1 text-xs font-medium">
              Evidence for
            </div>
            <EvidenceList items={item.evidence_for} supports />
          </div>
        ) : null}
        {item.evidence_against.length > 0 ? (
          <div>
            <div className="text-destructive mb-1 text-xs font-medium">
              Evidence against
            </div>
            <EvidenceList items={item.evidence_against} supports={false} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function HypothesesPanel({
  data,
  isLoading,
  error,
}: {
  data: HypothesesResponse | undefined;
  isLoading: boolean;
  error: unknown;
}) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }
  if (error) {
    return (
      <NotReady
        title="Hypotheses are not available yet"
        description="They appear once the agent finishes its investigation."
      />
    );
  }

  const rootCause = data?.root_cause;

  return (
    <div className="space-y-4">
      {rootCause ? (
        <div className="border-primary/30 bg-primary/5 rounded-lg border p-4">
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
            <Lightbulb className="size-3.5" />
            Root cause
          </div>
          <p className="mt-1.5 text-sm font-medium">{rootCause.statement}</p>
          <div className="text-muted-foreground mt-2 flex items-center gap-3 text-xs">
            <span>confidence {Math.round(rootCause.confidence * 100)}%</span>
            {rootCause.runner_up_confidence > 0 ? (
              <span>
                runner-up {Math.round(rootCause.runner_up_confidence * 100)}%
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        {data?.hypotheses.map((item) => (
          <HypothesisCard key={item.id} item={item} />
        ))}
      </div>

      {data && data.past_incidents.length > 0 ? (
        <div>
          <div className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
            <BookOpen className="size-3.5" />
            Past incident references
          </div>
          <div className="space-y-2">
            {data.past_incidents.map((incident) => (
              <div
                key={incident.doc_id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-md border p-3 text-sm"
                )}
              >
                <div className="min-w-0">
                  <span className="font-mono text-xs">
                    {incident.doc_id}
                  </span>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {incident.reason}
                  </p>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {incident.relevance}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
