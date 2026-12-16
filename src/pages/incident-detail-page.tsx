import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarClock,
  LoaderCircle,
  Play,
  RefreshCw,
  ScrollText,
  ThumbsDown,
  ThumbsUp,
  User,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ExecutionPanel } from "@/components/incidents/execution-panel";
import { HypothesesPanel } from "@/components/incidents/hypotheses-panel";
import { PlanPanel } from "@/components/incidents/plan-panel";
import { ReconciliationPanel } from "@/components/incidents/reconciliation-panel";
import { ReportPanel } from "@/components/incidents/report-panel";
import { TimelinePanel } from "@/components/incidents/timeline-panel";
import { ErrorAlert } from "@/components/shared/error-alert";
import { PageHeader } from "@/components/shared/page-header";
import { RunStatusBadge } from "@/components/shared/run-status-badge";
import { errorMessage } from "@/api/client";
import * as runsApi from "@/api/runs";
import { watchRun } from "@/api/sse";
import type { RunEvent, RunStatus } from "@/api/types";
import { fmtDateTime } from "@/lib/format";
import { useAuth } from "@/hooks/use-auth";

type DialogKind = "approve" | "reject" | "edit" | "execute" | "finalize" | null;

const LIVE_STATUSES: RunStatus[] = [
  "RUNNING",
  "WAITING_APPROVAL",
  "EXECUTING",
];

export function IncidentDetailPage() {
  const { runId = "" } = useParams();
  const queryClient = useQueryClient();
  const { user, hasRole } = useAuth();

  const [liveStatus, setLiveStatus] = useState<RunStatus | null>(null);
  const [liveEvents, setLiveEvents] = useState<RunEvent[]>([]);
  const [tab, setTab] = useState("timeline");
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [approveComment, setApproveComment] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [editExcludeIds, setEditExcludeIds] = useState("");
  const [editExcludeReplay, setEditExcludeReplay] = useState(false);
  const [editExcludeRefund, setEditExcludeRefund] = useState(false);
  const [editReplaySize, setEditReplaySize] = useState("");
  const [editRefundSize, setEditRefundSize] = useState("");
  const [editNote, setEditNote] = useState("");

  const runQuery = useQuery({
    queryKey: ["run", runId],
    queryFn: () => runsApi.getRun(runId),
  });
  const eventsQuery = useQuery({
    queryKey: ["run-events", runId],
    queryFn: () => runsApi.getRunEvents(runId),
  });

  // Artifacts only exist from certain stages on — skip the fetch (and 404 noise) until then.
  const currentStatus = runQuery.data?.status ?? liveStatus;
  const hasPlanStage = !!currentStatus && currentStatus !== "RUNNING";
  const hasExecutionStage =
    currentStatus === "EXECUTING" ||
    currentStatus === "EXECUTED" ||
    currentStatus === "STOPPED" ||
    currentStatus === "COMPLETED";
  const hasReportStage = currentStatus === "COMPLETED";
  const hypothesesQuery = useQuery({
    queryKey: ["hypotheses", runId],
    queryFn: () => runsApi.getHypotheses(runId),
    retry: false,
  });
  const planQuery = useQuery({
    queryKey: ["plan", runId],
    queryFn: () => runsApi.getPlan(runId),
    retry: false,
    enabled: hasPlanStage,
  });
  const executionQuery = useQuery({
    queryKey: ["execution", runId],
    queryFn: () => runsApi.getExecution(runId),
    retry: false,
    enabled: hasExecutionStage,
  });
  const reportQuery = useQuery({
    queryKey: ["report", runId],
    queryFn: () => runsApi.getReport(runId),
    retry: false,
    enabled: hasReportStage,
  });
  const approvalsQuery = useQuery({
    queryKey: ["approvals", runId],
    queryFn: () => runsApi.getApprovals(runId),
    retry: false,
  });

  // Live stream: updates status and appends new events; invalidates artifacts.
  useEffect(() => {
    if (!runId) return;
    const controller = new AbortController();
    watchRun(
      runId,
      (event) =>
        setLiveEvents((prev) =>
          prev.some((item) => item.id === event.id) ? prev : [...prev, event]
        ),
      (status) => {
        setLiveStatus(status);
        queryClient.invalidateQueries({ queryKey: ["run", runId] });
        if (status === "WAITING_APPROVAL" || status === "APPROVED") {
          queryClient.invalidateQueries({ queryKey: ["hypotheses", runId] });
          queryClient.invalidateQueries({ queryKey: ["plan", runId] });
        }
        if (status === "APPROVED" || status === "STOPPED" || status === "EXECUTING" || status === "EXECUTED") {
          queryClient.invalidateQueries({ queryKey: ["execution", runId] });
        }
        if (status === "COMPLETED" || status === "FAILED") {
          queryClient.invalidateQueries({ queryKey: ["report", runId] });
        }
      },
      controller.signal
    ).catch(() => {});
    return () => controller.abort();
  }, [runId, queryClient]);

  const status = runQuery.data?.status ?? liveStatus;
  const isLive = status !== null && LIVE_STATUSES.includes(status);
  const run = runQuery.data;

  const events = useMemo(() => {
    const base = eventsQuery.data ?? [];
    return [
      ...base,
      ...liveEvents.filter((item) => !base.some((existing) => existing.id === item.id)),
    ];
  }, [eventsQuery.data, liveEvents]);

  const canAct = hasRole("OPERATOR", "ADMIN");
  const startedByMe = !!user && run?.started_by === user.email;
  const selfApproveBlocked = startedByMe && !hasRole("ADMIN");
  const plan = planQuery.data;
  const canApprove = canAct && status === "WAITING_APPROVAL" && !!plan;
  const canExecute =
    canAct &&
    (status === "APPROVED" || status === "STOPPED") &&
    plan?.status === "APPROVED";
  const canFinalize =
    canAct &&
    status === "EXECUTED" &&
    !!executionQuery.data?.verification?.matches;

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["run", runId] });
    queryClient.invalidateQueries({ queryKey: ["plan", runId] });
    queryClient.invalidateQueries({ queryKey: ["approvals", runId] });
    queryClient.invalidateQueries({ queryKey: ["execution", runId] });
    queryClient.invalidateQueries({ queryKey: ["report", runId] });
  };

  const approveMutation = useMutation({
    mutationFn: () =>
      runsApi.approvePlan(runId, {
        plan_hash: plan!.hash,
        comment: approveComment.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success("Plan approved");
      setDialog(null);
      setApproveComment("");
      invalidateAll();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const rejectMutation = useMutation({
    mutationFn: () =>
      runsApi.rejectPlan(runId, {
        plan_hash: plan!.hash,
        reason: rejectReason.trim(),
      }),
    onSuccess: () => {
      toast.success("Plan rejected — no changes were made");
      setDialog(null);
      setRejectReason("");
      invalidateAll();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const editMutation = useMutation({
    mutationFn: () =>
      runsApi.editPlan(runId, {
        plan_hash: plan!.hash,
        exclude_payment_ids: editExcludeIds
          .split(/[\s,]+/)
          .map((item) => item.trim())
          .filter(Boolean),
        exclude_buckets: [
          ...(editExcludeReplay ? (["REPLAY"] as const) : []),
          ...(editExcludeRefund ? (["REFUND"] as const) : []),
        ],
        replay_batch_size: editReplaySize ? Number(editReplaySize) : undefined,
        refund_batch_size: editRefundSize ? Number(editRefundSize) : undefined,
        note: editNote.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success("Plan edited — a fresh approval is required");
      setDialog(null);
      setEditExcludeIds("");
      setEditExcludeReplay(false);
      setEditExcludeRefund(false);
      setEditReplaySize("");
      setEditRefundSize("");
      setEditNote("");
      invalidateAll();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const executeMutation = useMutation({
    mutationFn: () => runsApi.executePlan(runId),
    onSuccess: () => {
      toast.success("Execution started");
      setDialog(null);
      invalidateAll();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const finalizeMutation = useMutation({
    mutationFn: () => runsApi.finalizeRun(runId),
    onSuccess: () => {
      toast.success("Report generated");
      setDialog(null);
      setTab("report");
      invalidateAll();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  if (runQuery.isError) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/incidents">
            <ArrowLeft />
            Back to incidents
          </Link>
        </Button>
        <ErrorAlert
          title="Could not load this incident"
          error={runQuery.error}
        />
      </div>
    );
  }

  const busy =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    editMutation.isPending ||
    executeMutation.isPending ||
    finalizeMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/incidents">
            <ArrowLeft />
            Back to incidents
          </Link>
        </Button>

        <PageHeader
          title={
            <span className="flex items-center gap-3">
              <span className="font-mono">{runId || "…"}</span>
              {status ? <RunStatusBadge status={status} /> : null}
              {isLive ? (
                <Badge variant="info" className="text-[11px]">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-current" />
                  </span>
                  live
                </Badge>
              ) : null}
            </span>
          }
          description={
            <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {run ? (
                <>
                  <span className="flex items-center gap-1.5">
                    <User className="size-3.5" />
                    {run.started_by ?? "unknown"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarClock className="size-3.5" />
                    {fmtDateTime(run.created_at)}
                  </span>
                  {run.current_step ? (
                    <span className="font-mono text-xs">
                      step: {run.current_step}
                    </span>
                  ) : null}
                </>
              ) : (
                "Loading run…"
              )}
            </span>
          }
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {canApprove && !selfApproveBlocked ? (
                <>
                  <Button
                    size="sm"
                    onClick={() => setDialog("approve")}
                    disabled={busy}
                  >
                    <ThumbsUp />
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDialog("reject")}
                    disabled={busy}
                  >
                    <ThumbsDown />
                    Reject
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDialog("edit")}
                    disabled={busy}
                  >
                    Edit plan
                  </Button>
                </>
              ) : null}
              {canExecute ? (
                <Button
                  size="sm"
                  onClick={() => setDialog("execute")}
                  disabled={busy}
                >
                  <Play />
                  Execute plan
                </Button>
              ) : null}
              {canFinalize ? (
                <Button
                  size="sm"
                  onClick={() => setDialog("finalize")}
                  disabled={busy}
                >
                  <ScrollText />
                  Finalize report
                </Button>
              ) : null}
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : null}
            </div>
          }
        />

        {status === "WAITING_APPROVAL" && selfApproveBlocked ? (
          <div className="text-muted-foreground rounded-md border p-3 text-sm">
            Four-eyes rule: you started this run, so another OPERATOR or an
            ADMIN must approve the plan.
          </div>
        ) : null}

        {run?.alert ? (
          <div className="rounded-md border p-3 text-sm">
            <div className="text-muted-foreground mb-1 text-xs font-medium tracking-wide uppercase">
              Alert
            </div>
            {run.alert}
          </div>
        ) : null}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="hypotheses">Hypotheses</TabsTrigger>
          <TabsTrigger value="reconciliation">Reconciliation</TabsTrigger>
          <TabsTrigger value="plan">Plan</TabsTrigger>
          <TabsTrigger value="execution">Execution</TabsTrigger>
          <TabsTrigger value="report">Report</TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="mt-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="text-muted-foreground text-sm">
              {events.length} event{events.length === 1 ? "" : "s"}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                queryClient.invalidateQueries({
                  queryKey: ["run-events", runId],
                });
                setLiveEvents([]);
              }}
            >
              <RefreshCw />
              Refresh
            </Button>
          </div>
          {eventsQuery.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : eventsQuery.isError ? (
            <ErrorAlert
              title="Could not load events"
              error={eventsQuery.error}
            />
          ) : (
            <TimelinePanel events={events} live={!!isLive} />
          )}
        </TabsContent>

        <TabsContent value="hypotheses" className="mt-4">
          <HypothesesPanel
            data={hypothesesQuery.data}
            isLoading={hypothesesQuery.isLoading}
            error={hypothesesQuery.error}
          />
        </TabsContent>

        <TabsContent value="reconciliation" className="mt-4">
          <ReconciliationPanel runId={runId} />
        </TabsContent>

        <TabsContent value="plan" className="mt-4">
          <div className="space-y-4">
            {approvalsQuery.data && approvalsQuery.data.length > 0 ? (
              <div>
                <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                  Approval history
                </div>
                <ul className="space-y-2">
                  {approvalsQuery.data.map((approval) => (
                    <li
                      key={approval.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-2.5 text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <Badge
                          variant={
                            approval.decision === "APPROVED"
                              ? "success"
                              : "destructive"
                          }
                        >
                          {approval.decision}
                        </Badge>
                        <span className="text-muted-foreground text-xs">
                          v{approval.plan_version} · {approval.actor_email}
                        </span>
                      </span>
                      <span className="text-muted-foreground text-xs tabular-nums">
                        {fmtDateTime(approval.created_at)}
                      </span>
                      {approval.comment ? (
                        <span className="text-muted-foreground w-full text-xs">
                          “{approval.comment}”
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <PlanPanel
              data={planQuery.data}
              isLoading={planQuery.isLoading}
              error={planQuery.error}
            />
          </div>
        </TabsContent>

        <TabsContent value="execution" className="mt-4">
          <ExecutionPanel
            data={executionQuery.data}
            isLoading={executionQuery.isLoading}
            error={executionQuery.error}
          />
        </TabsContent>

        <TabsContent value="report" className="mt-4">
          <ReportPanel
            data={reportQuery.data}
            isLoading={reportQuery.isLoading}
            error={reportQuery.error}
          />
        </TabsContent>
      </Tabs>

      {/* Approve dialog */}
      <Dialog open={dialog === "approve"} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve the recovery plan</DialogTitle>
            <DialogDescription>
              Approving allows execution against live data. Add a comment for
              the audit trail (optional).
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Looks good to me…"
            value={approveComment}
            onChange={(e) => setApproveComment(e.target.value)}
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialog(null)}
              disabled={approveMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={() => approveMutation.mutate()}
              disabled={approveMutation.isPending}
            >
              {approveMutation.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : null}
              Approve plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject dialog */}
      <Dialog open={dialog === "reject"} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject the recovery plan</DialogTitle>
            <DialogDescription>
              The run completes with no changes made. Give a reason (at least 5
              characters).
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Why is this plan not acceptable?"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialog(null)}
              disabled={rejectMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => rejectMutation.mutate()}
              disabled={rejectMutation.isPending || rejectReason.trim().length < 5}
            >
              {rejectMutation.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : null}
              Reject plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={dialog === "edit"} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit the plan</DialogTitle>
            <DialogDescription>
              The agent re-plans a safer, smaller version which needs a fresh
              approval.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="exclude_ids">
                Exclude payment IDs (comma or line separated)
              </Label>
              <Textarea
                id="exclude_ids"
                placeholder="pay_abc123, pay_def456"
                value={editExcludeIds}
                onChange={(e) => setEditExcludeIds(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Exclude buckets</Label>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={editExcludeReplay}
                    onCheckedChange={(checked) =>
                      setEditExcludeReplay(checked === true)
                    }
                  />
                  REPLAY
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={editExcludeRefund}
                    onCheckedChange={(checked) =>
                      setEditExcludeRefund(checked === true)
                    }
                  />
                  REFUND
                </label>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="replay_size">Replay batch size (≤25)</Label>
                <Input
                  id="replay_size"
                  type="number"
                  min={1}
                  max={25}
                  value={editReplaySize}
                  onChange={(e) => setEditReplaySize(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="refund_size">Refund batch size (≤4)</Label>
                <Input
                  id="refund_size"
                  type="number"
                  min={1}
                  max={4}
                  value={editRefundSize}
                  onChange={(e) => setEditRefundSize(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit_note">Note</Label>
              <Input
                id="edit_note"
                placeholder="Why the plan needs this change"
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialog(null)}
              disabled={editMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={() => editMutation.mutate()}
              disabled={
                editMutation.isPending ||
                (!editExcludeIds.trim() &&
                  !editExcludeReplay &&
                  !editExcludeRefund &&
                  !editReplaySize &&
                  !editRefundSize)
              }
            >
              {editMutation.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : null}
              Submit edits
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Execute confirmation */}
      <AlertDialog open={dialog === "execute"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Execute the approved plan?</AlertDialogTitle>
            <AlertDialogDescription>
              This starts the recovery against live payments: replays and
              refunds will be issued as planned. The execution is batch-wise
              and verified afterwards.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={executeMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                executeMutation.mutate();
              }}
              disabled={executeMutation.isPending}
            >
              {executeMutation.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : null}
              Execute
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Finalize confirmation */}
      <AlertDialog open={dialog === "finalize"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Finalize and build the report?</AlertDialogTitle>
            <AlertDialogDescription>
              Generates the incident report, resolves the ticket and saves the
              lesson to the agent's memory. This is idempotent.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={finalizeMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                finalizeMutation.mutate();
              }}
              disabled={finalizeMutation.isPending}
            >
              {finalizeMutation.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : null}
              Finalize
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
