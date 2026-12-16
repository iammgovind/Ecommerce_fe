import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { GitCompareArrows, LoaderCircle, Plus, Rocket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorAlert } from "@/components/shared/error-alert";
import { errorMessage } from "@/api/client";
import * as dataApi from "@/api/data";
import type { DeploymentDiffOut, DeploymentOut } from "@/api/types";
import { fmtDateTime } from "@/lib/format";
import { useAuth } from "@/hooks/use-auth";

const STATUS_VARIANT: Record<
  string,
  "success" | "destructive" | "warning"
> = {
  SUCCESS: "success",
  FAILED: "destructive",
  ROLLED_BACK: "warning",
};

function DiffDialog({
  deployment,
  onClose,
}: {
  deployment: DeploymentOut | null;
  onClose: () => void;
}) {
  const query = useQuery<DeploymentDiffOut>({
    queryKey: ["deployment-diff", deployment?.id],
    queryFn: () => dataApi.getDeploymentDiff(deployment!.id),
    enabled: !!deployment,
  });

  return (
    <Dialog open={!!deployment} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Diff {deployment?.service} {deployment?.version}
          </DialogTitle>
          <DialogDescription>
            {query.data?.previous_version
              ? `Changes since ${query.data.previous_version}`
              : "First recorded version of this service"}
          </DialogDescription>
        </DialogHeader>
        {query.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : query.isError ? (
          <ErrorAlert title="Could not load diff" error={query.error} />
        ) : query.data ? (
          <div className="space-y-5">
            {query.data.files_changed.length > 0 ? (
              <div>
                <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                  Files changed
                </div>
                <ul className="space-y-1">
                  {query.data.files_changed.map((file) => (
                    <li
                      key={file.path}
                      className="flex items-center justify-between gap-3 font-mono text-xs"
                    >
                      <span className="truncate">{file.path}</span>
                      <span className="shrink-0 tabular-nums">
                        <span className="text-success">+{file.additions}</span>{" "}
                        <span className="text-destructive">-{file.deletions}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {query.data.config_changes.length > 0 ? (
              <div>
                <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                  Config changes
                </div>
                <ul className="space-y-2 text-sm">
                  {query.data.config_changes.map((change) => (
                    <li key={change.key} className="rounded-md border p-2.5">
                      <span className="font-mono text-xs">{change.key}</span>
                      <div className="mt-1 font-mono text-xs">
                        <span className="text-destructive line-through">
                          {change.old}
                        </span>{" "}
                        →{" "}
                        <span className="text-success">{change.new}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {query.data.schema_changes.length > 0 ? (
              <div>
                <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                  Schema changes
                </div>
                <ul className="space-y-2 text-sm">
                  {query.data.schema_changes.map((change, index) => (
                    <li key={index} className="rounded-md border p-2.5">
                      <span className="font-medium">{change.event}</span>
                      <span className="text-muted-foreground">
                        {" "}
                        — {change.change}
                      </span>
                      <div className="text-muted-foreground mt-0.5 font-mono text-xs">
                        {change.from_version} → {change.to_version}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {query.data.files_changed.length === 0 &&
            query.data.config_changes.length === 0 &&
            query.data.schema_changes.length === 0 ? (
              <div className="text-muted-foreground text-sm">
                No changes recorded for this deployment.
              </div>
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function DeploymentsPanel() {
  const { hasRole } = useAuth();
  const queryClient = useQueryClient();
  const canRecord = hasRole("ADMIN");

  const [diffTarget, setDiffTarget] = useState<DeploymentOut | null>(null);
  const [recordOpen, setRecordOpen] = useState(false);
  const [service, setService] = useState("");
  const [version, setVersion] = useState("");
  const [deployedBy, setDeployedBy] = useState("");
  const [summary, setSummary] = useState("");
  const [changes, setChanges] = useState("");

  const deployments = useQuery({
    queryKey: ["deployments"],
    queryFn: () => dataApi.listDeployments(),
  });

  const recordMutation = useMutation({
    mutationFn: () =>
      dataApi.createDeployment({
        service: service.trim(),
        version: version.trim(),
        deployed_by: deployedBy.trim(),
        summary: summary.trim(),
        changes: changes
          .split(/\n+/)
          .map((line) => line.trim())
          .filter(Boolean),
      }),
    onSuccess: () => {
      toast.success("Deployment recorded");
      setRecordOpen(false);
      setService("");
      setVersion("");
      setDeployedBy("");
      setSummary("");
      setChanges("");
      queryClient.invalidateQueries({ queryKey: ["deployments"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  if (deployments.isError) {
    return <ErrorAlert title="Could not load deployments" error={deployments.error} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-muted-foreground text-sm">
          {deployments.data?.length ?? 0} deployments recorded
        </div>
        {canRecord ? (
          <Button size="sm" onClick={() => setRecordOpen(true)}>
            <Plus />
            Record deployment
          </Button>
        ) : null}
      </div>

      {deployments.isLoading ? (
        <Table>
          <TableHeader>
            <TableRow>
              {Array.from({ length: 6 }).map((_, i) => (
                <TableHead key={i}>
                  <Skeleton className="h-4 w-24" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 4 }).map((_, r) => (
              <TableRow key={r}>
                {Array.from({ length: 6 }).map((_, c) => (
                  <TableCell key={c}>
                    <Skeleton className="h-4 w-full max-w-32" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : deployments.data && deployments.data.length === 0 ? (
        <EmptyState
          icon={<Rocket className="size-10" />}
          title="No deployments yet"
          description="Record one to enable incident correlation."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Deployed by</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Summary</TableHead>
                <TableHead>Changes</TableHead>
                <TableHead className="text-right">Deployed at</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {deployments.data?.map((deployment) => (
                <TableRow key={deployment.id}>
                  <TableCell className="text-sm font-medium">
                    {deployment.service}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono">
                      {deployment.version}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">
                    {deployment.deployed_by}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[deployment.status]}>
                      {deployment.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-72">
                    <span className="block truncate" title={deployment.summary}>
                      {deployment.summary}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-56">
                    <span
                      className="text-muted-foreground block truncate text-xs"
                      title={deployment.changes.join("\n")}
                    >
                      {deployment.changes.length > 0
                        ? deployment.changes.join(", ")
                        : "—"}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-right text-xs tabular-nums whitespace-nowrap">
                    {fmtDateTime(deployment.deployed_at)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDiffTarget(deployment)}
                    >
                      <GitCompareArrows />
                      Diff
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={recordOpen} onOpenChange={(open) => !open && setRecordOpen(false)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Record a deployment</DialogTitle>
            <DialogDescription>
              Mimics a CI/CD webhook. Only ADMINs can record deployments.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="dep_service">Service</Label>
                <Input
                  id="dep_service"
                  placeholder="checkout-api"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dep_version">Version</Label>
                <Input
                  id="dep_version"
                  placeholder="v1.4.2"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dep_by">Deployed by</Label>
              <Input
                id="dep_by"
                placeholder="ci-bot"
                value={deployedBy}
                onChange={(e) => setDeployedBy(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dep_summary">Summary</Label>
              <Input
                id="dep_summary"
                placeholder="What changed?"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dep_changes">Changes (one per line)</Label>
              <Textarea
                id="dep_changes"
                placeholder={"Adds idempotent replay handler\nBumps event schema to v2"}
                value={changes}
                onChange={(e) => setChanges(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRecordOpen(false)}
              disabled={recordMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={() => recordMutation.mutate()}
              disabled={
                recordMutation.isPending ||
                !service.trim() ||
                !version.trim() ||
                !deployedBy.trim()
              }
            >
              {recordMutation.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : null}
              Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DiffDialog
        deployment={diffTarget}
        onClose={() => setDiffTarget(null)}
      />
    </div>
  );
}
