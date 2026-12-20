import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, Bug, Eraser, LoaderCircle, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { errorMessage } from "@/api/client";
import { ErrorAlert } from "@/components/shared/error-alert";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { useAuth } from "@/hooks/use-auth";
import * as authApi from "@/api/auth";
import * as miscApi from "@/api/misc";
import type { Role } from "@/api/types";
import { fmtDateTime, fmtNumber } from "@/lib/format";

function UsersCard() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const users = useQuery({
    queryKey: ["users"],
    queryFn: authApi.listUsers,
  });

  const changeRole = useMutation({
    mutationFn: ({ id, role }: { id: number; role: Role }) =>
      authApi.changeRole(id, role),
    onSuccess: (updated) => {
      toast.success(`${updated.full_name} is now ${updated.role}`);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="text-muted-foreground size-4" />
          Users
        </CardTitle>
        <CardDescription>
          Change roles here — the change applies to the next API call.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {users.isError ? (
          <ErrorAlert title="Could not load users" error={users.error} />
        ) : users.isLoading ? (
          <TableSkeleton columns={5} />
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.data?.map((u) => {
                  const isSelf = u.id === user?.id;
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">
                        {u.full_name}
                        {isSelf ? (
                          <span className="text-muted-foreground ml-1 text-xs">
                            (you)
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-xs">{u.email}</TableCell>
                      <TableCell>
                        <Select
                          value={u.role}
                          disabled={isSelf}
                          onValueChange={(v) =>
                            changeRole.mutate({ id: u.id, role: v as Role })
                          }
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ADMIN">ADMIN</SelectItem>
                            <SelectItem value="OPERATOR">OPERATOR</SelectItem>
                            <SelectItem value="VIEWER">VIEWER</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Badge variant={u.is_active ? "success" : "secondary"}>
                          {u.is_active ? "active" : "disabled"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs tabular-nums whitespace-nowrap">
                        {fmtDateTime(u.created_at)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function LlmCard() {
  const status = useQuery({
    queryKey: ["llm-status"],
    queryFn: miscApi.getLlmStatus,
  });

  const ping = useMutation({
    mutationFn: miscApi.pingLlm,
    onSuccess: (result) =>
      toast.success(
        `LLM answered in ${fmtNumber(result.duration_ms as number)} ms`,
      ),
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="text-muted-foreground size-4" />
          LLM provider
        </CardTitle>
        <CardDescription>
          The agent's model. In mock mode no real calls are made.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {status.isError ? (
          <ErrorAlert title="Could not load LLM status" error={status.error} />
        ) : !status.data ? (
          <TableSkeleton columns={4} />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Badge variant={status.data.key_configured ? "success" : "warning"}>
                {status.data.key_configured ? "key configured" : "no API key"}
              </Badge>
              <Badge variant="secondary">active: {status.data.active}</Badge>
              {status.data.model ? (
                <Badge variant="secondary">model: {status.data.model}</Badge>
              ) : null}
              <span className="text-muted-foreground text-xs">
                provider {status.data.configured_provider} · budget{" "}
                {fmtNumber(status.data.call_budget_per_run)} calls/run · max{" "}
                {fmtNumber(status.data.max_investigation_steps)} steps
              </span>
            </div>
            {status.data.fallback_models.length > 0 ? (
              <p className="text-muted-foreground text-xs">
                Fallbacks: {status.data.fallback_models.join(", ")}
              </p>
            ) : null}
            {Object.keys(status.data.events).length > 0 ? (
              <div className="grid gap-2 text-sm sm:grid-cols-2">
                {Object.entries(status.data.events).map(([event, count]) => (
                  <div
                    key={event}
                    className="bg-muted/60 flex items-baseline justify-between gap-4 rounded-md border px-3 py-2"
                  >
                    <span className="text-muted-foreground text-xs">{event}</span>
                    <span className="font-medium tabular-nums">
                      {fmtNumber(count)}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
            <p className="text-muted-foreground text-xs">{status.data.note}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => ping.mutate()}
              disabled={ping.isPending}
            >
              {ping.isPending ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <Bot />
              )}
              Ping LLM
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function DemoCard() {
  const queryClient = useQueryClient();
  const [resetOpen, setResetOpen] = useState(false);
  const [clearMemory, setClearMemory] = useState(true);
  const [fault, setFault] = useState<"replay_rejected">("replay_rejected");
  const [atCall, setAtCall] = useState("");

  const reset = useMutation({
    mutationFn: () => miscApi.resetDemo({ confirm: true, clear_memory: clearMemory }),
    onSuccess: (result) => {
      const kept = result.kept
        .map((k) => k.replace(/_/g, " "))
        .join(" · ");
      toast.success(`Demo reset in ${fmtNumber(result.duration_ms)} ms`, {
        description: `Kept: ${kept}`,
      });
      setResetOpen(false);
      queryClient.invalidateQueries();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const inject = useMutation({
    mutationFn: () =>
      miscApi.injectFault({
        fault,
        at_call: atCall.trim() ? Number(atCall) : undefined,
      }),
    onSuccess: () =>
      toast.success("Fault armed — the next run will hit it once.", {
        description: "Reset the demo to disarm it.",
      }),
    onError: (error) => toast.error(errorMessage(error)),
  });

  const disarm = useMutation({
    mutationFn: miscApi.disarmFault,
    onSuccess: () => toast.success("Fault disarmed."),
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eraser className="text-muted-foreground size-4" />
          Demo controls
        </CardTitle>
        <CardDescription>
          Wipe and rebuild the synthetic data, or arm a one-time fault to watch
          the agent self-correct. ADMIN only — destructive.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label className="text-sm">Reset demo data</Label>
          <p className="text-muted-foreground text-xs">
            Rebuilds payments, orders, events, deployments and logs. Users are
            kept. Disarms any fault.
          </p>
          <div className="flex items-center gap-2">
            <Checkbox
              id="clear-memory"
              checked={clearMemory}
              onCheckedChange={(v) => setClearMemory(v === true)}
            />
            <Label htmlFor="clear-memory" className="text-sm font-normal">
              Also clear agent memory (lessons)
            </Label>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setResetOpen(true)}
            disabled={reset.isPending}
          >
            {reset.isPending ? <LoaderCircle className="animate-spin" /> : <Eraser />}
            Reset demo…
          </Button>
        </div>

        <div className="space-y-3 border-t pt-4">
          <div className="space-y-1">
            <Label className="text-sm">Failure injection</Label>
            <p className="text-muted-foreground text-xs">
              The next recovery run will hit the armed fault once, then the
              agent must detect and work around it.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">Fault</Label>
              <Select value={fault} onValueChange={(v) => setFault(v as "replay_rejected")}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="replay_rejected">
                    replay_rejected
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs">At call # (optional)</Label>
              <Input
                className="w-32"
                type="number"
                min={1}
                placeholder="e.g. 1"
                value={atCall}
                onChange={(e) => setAtCall(e.target.value)}
              />
            </div>
            <Button
              size="sm"
              onClick={() => inject.mutate()}
              disabled={inject.isPending}
            >
              {inject.isPending ? <LoaderCircle className="animate-spin" /> : <Bug />}
              Arm fault
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => disarm.mutate()}
              disabled={disarm.isPending}
            >
              <ShieldCheck />
              Disarm
            </Button>
          </div>
        </div>

        <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset the demo data?</AlertDialogTitle>
              <AlertDialogDescription>
                All synthetic payments, orders, events, deployments, logs,
                incidents and tool calls will be wiped and reseeded. Users are
                kept. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={reset.isPending}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-white hover:bg-destructive/90"
                disabled={reset.isPending}
                onClick={(e) => {
                  e.preventDefault();
                  reset.mutate();
                }}
              >
                {reset.isPending ? <LoaderCircle className="animate-spin" /> : <Eraser />}
                Reset
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}

export function AdminPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin"
        description="Users, LLM configuration and demo data controls."
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <UsersCard />
        <div className="space-y-4">
          <LlmCard />
          <DemoCard />
        </div>
      </div>
    </div>
  );
}
