import { Button } from "@/components/ui/button";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { fmtNumber } from "@/lib/format";

export function Pagination({
  total,
  limit,
  offset,
  onChange,
}: {
  total: number;
  limit: number;
  offset: number;
  onChange: (offset: number) => void;
}) {
  const page = Math.floor(offset / limit) + 1;
  const pages = Math.max(1, Math.ceil(total / limit));
  return (
    <div className="text-muted-foreground flex items-center justify-between gap-2 text-sm border-t border-border/50 pt-3">
      <span>
        {total > 0 ? (
          <>
            {fmtNumber(offset + 1)}–{fmtNumber(Math.min(offset + limit, total))} of{" "}
            {fmtNumber(total)}
          </>
        ) : (
          "0 results"
        )}
      </span>
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          className="size-7"
          disabled={offset === 0}
          onClick={() => onChange(Math.max(0, offset - limit))}
          aria-label="Previous page"
        >
          <ChevronLeftIcon />
        </Button>
        <span className="min-w-16 text-center tabular-nums text-xs font-medium">
          {page} / {pages}
        </span>
        <Button
          variant="outline"
          size="icon"
          className="size-7"
          disabled={offset + limit >= total}
          onClick={() => onChange(offset + limit)}
          aria-label="Next page"
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  );
}
