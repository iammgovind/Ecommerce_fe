import { Badge } from "@/components/ui/badge";

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "success"
  | "warning"
  | "info"
  | "outline";

/** Tone map for reconciliation buckets. */
const BUCKET_TONE: Record<string, BadgeVariant> = {
  REPLAY: "info",
  REFUND: "warning",
  ALREADY_HEALED: "success",
  ALREADY_REFUNDED: "success",
  HEALTHY: "secondary",
  NOT_AFFECTED: "secondary",
  MANUAL_REVIEW: "destructive",
};

export function BucketBadge({
  bucket,
  className,
}: {
  bucket: string;
  className?: string;
}) {
  return (
    <Badge variant={BUCKET_TONE[bucket] ?? "outline"} className={className}>
      {bucket.replace("_", " ")}
    </Badge>
  );
}
