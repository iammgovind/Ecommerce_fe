import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckIcon, CopyIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function JsonView({
  value,
  className,
  maxHeight = "max-h-80",
}: {
  value: unknown;
  className?: string;
  maxHeight?: string;
}) {
  const [copied, setCopied] = useState(false);
  const text = JSON.stringify(value, null, 2) ?? "null";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable; ignore
    }
  };

  return (
    <div className={cn("relative", className)}>
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 z-10 size-7"
        onClick={copy}
        aria-label="Copy JSON"
      >
        {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
      </Button>
      <pre
        className={cn(
          "bg-muted/60 overflow-auto rounded-md border p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap",
          maxHeight
        )}
      >
        {text}
      </pre>
    </div>
  );
}
