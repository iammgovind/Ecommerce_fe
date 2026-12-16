import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4 text-center">
      <Compass className="text-muted-foreground/60 size-10" />
      <div>
        <div className="text-2xl font-semibold">Page not found</div>
        <p className="text-muted-foreground mt-1 text-sm">
          The page you are looking for does not exist.
        </p>
      </div>
      <Button asChild>
        <Link to="/">Back to dashboard</Link>
      </Button>
    </div>
  );
}
