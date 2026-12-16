import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BucketBadge } from "@/components/incidents/bucket-badge";
import { NotReady } from "@/components/shared/not-ready";
import { Pagination } from "@/components/shared/pagination";
import { StatCard } from "@/components/shared/stat-card";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { CircleDollarSign, Layers, ListFilter, ScanSearch } from "lucide-react";
import * as runsApi from "@/api/runs";
import { BUCKETS, type Bucket } from "@/api/types";
import { fmtMoney, fmtNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

const PAYMENT_STATUS_TONE: Record<
  string,
  "default" | "secondary" | "success" | "warning" | "destructive" | "info"
> = {
  CAPTURED: "success",
  FAILED: "destructive",
  PENDING: "warning",
  REFUNDED: "info",
};

export function ReconciliationPanel({ runId }: { runId: string }) {
  const [bucket, setBucket] = useState<Bucket | "ALL">("ALL");
  const [offset, setOffset] = useState(0);

  const query = useQuery({
    queryKey: ["reconciliation", runId, bucket, offset],
    queryFn: () =>
      runsApi.getReconciliation(runId, {
        bucket: bucket === "ALL" ? undefined : bucket,
        limit: PAGE_SIZE,
        offset,
      }),
    placeholderData: keepPreviousData,
    retry: false,
  });

  if (query.isLoading && !query.data) return <TableSkeleton columns={6} />;
  if (query.isError) {
    return (
      <NotReady
        title="Reconciliation is not available yet"
        description="The agent publishes it after it finishes cross-checking payments and events."
      />
    );
  }

  const data = query.data;
  if (!data) return null;

  const bucketFilter = (value: Bucket | "ALL") => {
    setBucket(value);
    setOffset(0);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Payments examined"
          icon={<ScanSearch className="size-3.5" />}
          value={fmtNumber(data.examined)}
        />
        <StatCard
          label="Need recovery"
          icon={<CircleDollarSign className="size-3.5" />}
          value={fmtNumber(data.needs_recovery)}
          tone="warning"
        />
        <StatCard
          label="Duplicates flagged"
          icon={<Layers className="size-3.5" />}
          value={fmtNumber(data.duplicates_flagged)}
          tone="info"
        />
        <StatCard
          label="Filtered total"
          value={fmtNumber(data.filtered_total)}
          hint={
            data.filtered_total > 0
              ? "excluded by safety filters"
              : "nothing excluded"
          }
        />
      </div>

      <div>
        <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
          Buckets
        </div>
        <div className="flex flex-wrap gap-2">
          {BUCKETS.map((item) => (
            <Button
              key={item}
              variant={bucket === item ? "default" : "outline"}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => bucketFilter(item)}
            >
              <BucketBadge
                bucket={item}
                className={cn(bucket === item && "border-transparent bg-transparent")}
              />
              <span className="tabular-nums">{fmtNumber(data.counts[item] ?? 0)}</span>
            </Button>
          ))}
          {bucket !== "ALL" ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => bucketFilter("ALL")}
            >
              Clear filter
            </Button>
          ) : null}
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Payment</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Order</TableHead>
              <TableHead>Bucket</TableHead>
              <TableHead className="text-right">Dup events</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-muted-foreground py-8 text-center"
                >
                  <ListFilter className="mx-auto mb-2 size-6 opacity-50" />
                  No payments in this bucket.
                </TableCell>
              </TableRow>
            ) : (
              data.items.map((item) => (
                <TableRow key={item.payment_id}>
                  <TableCell className="font-mono text-xs">
                    {item.payment_id}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {fmtMoney(item.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={PAYMENT_STATUS_TONE[item.status] ?? "secondary"}
                    >
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {item.order_id ?? "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <BucketBadge bucket={item.bucket} />
                      <span
                        className="text-muted-foreground text-xs"
                        title={item.reason_code}
                      >
                        {item.reason_code}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {item.duplicate_events > 0 ? (
                      <Badge variant="warning">{item.duplicate_events}</Badge>
                    ) : (
                      "0"
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination
        total={data.examined}
        limit={PAGE_SIZE}
        offset={offset}
        onChange={setOffset}
      />
    </div>
  );
}
