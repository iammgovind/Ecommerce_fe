import { Component, type ErrorInfo, type ReactNode } from "react";
import { ExclamationMark, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Catches render errors in a page so one broken view never whites-out the app. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="bg-destructive/10 text-destructive rounded-full p-3">
            <ExclamationMark className="size-6" />
          </div>
          <h2 className="text-lg font-semibold">
            Something went wrong on this page
          </h2>
          <p className="text-muted-foreground max-w-md text-sm break-words">
            {this.state.error.message}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => this.setState({ error: null })}
            >
              <RotateCcw />
              Try again
            </Button>
            <Button onClick={() => window.location.reload()}>
              Reload page
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
