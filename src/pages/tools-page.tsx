import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { History, LoaderCircle, Play, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorAlert } from "@/components/shared/error-alert";
import { JsonView } from "@/components/shared/json-view";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { errorMessage } from "@/api/client";
import * as miscApi from "@/api/misc";
import { fmtDateTime } from "@/lib/format";
import { useAuth } from "@/hooks/use-auth";

const PAGE_SIZE = 15;

export function ToolsPage() {
  const { hasRole } = useAuth();
  const queryClient = useQueryClient();
  const canCall = hasRole("OPERATOR", "ADMIN");

  const tools = useQuery({
    queryKey: ["tools"],
    queryFn: miscApi.listTools,
  });

  // ---- Call tool form ---------------------------------------------------------
  const [selectedTool, setSelectedTool] = useState("");
  const [argumentsText, setArgumentsText] = useState("{}");

  const callMutation = useMutation({
    mutationFn: () => {
      let args: Record<string, unknown>;
      try {
        args = JSON.parse(argumentsText || "{}") as Record<string, unknown>;
      } catch {
        throw new Error("Arguments must be valid JSON");
      }
      return miscApi.callTool({ tool: selectedTool, arguments: args });
    },
    onSuccess: (result) => {
      toast.success(`Call #${result.call_id} succeeded in ${result.duration_ms} ms`);
      queryClient.invalidateQueries({ queryKey: ["tool-calls"] });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  // ---- History -----------------------------------------------------------------
  const [historyTool, setHistoryTool] = useState("ALL");
  const [historyStatus, setHistoryStatus] = useState("ALL");
  const [offset, setOffset] = useState(0);

  const history = useQuery({
    queryKey: ["tool-calls", historyTool, historyStatus, offset],
    queryFn: () =>
      miscApi.listToolCalls({
        tool: historyTool === "ALL" ? undefined : historyTool,
        status: historyStatus === "ALL" ? undefined : (historyStatus as "OK" | "ERROR"),
        limit: PAGE_SIZE,
        offset,
      }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tools"
        description="The agent's toolbox — inspect, call and audit every tool."
      />

      <Tabs defaultValue="registry">
        <TabsList>
          <TabsTrigger value="registry">
            <Wrench />
            Registry
          </TabsTrigger>
          <TabsTrigger value="call">
            <Play />
            Call tool
          </TabsTrigger>
          <TabsTrigger value="history">
            <History />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="registry" className="mt-4">
          {tools.isLoading ? (
            <TableSkeleton columns={3} rows={6} />
          ) : tools.isError ? (
            <ErrorAlert title="Could not load tools" error={tools.error} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {tools.data?.map((tool) => (
                <Card key={tool.name}>
                  <CardContent className="space-y-3 pt-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold">
                        {tool.name}
                      </span>
                      <Badge
                        variant={tool.kind === "write" ? "warning" : "info"}
                      >
                        {tool.kind}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {tool.description}
                    </p>
                    <JsonView
                      value={tool.input_schema}
                      maxHeight="max-h-48"
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="call" className="mt-4">
          {!canCall ? (
            <div className="text-muted-foreground rounded-md border border-dashed px-4 py-10 text-center text-sm">
              Your role is read-only. Only OPERATOR and ADMIN roles can call
              tools.
            </div>
          ) : (
            <Card>
              <CardContent className="space-y-4 pt-4">
                <div className="space-y-1.5">
                  <div className="text-sm font-medium">Tool</div>
                  <Select value={selectedTool} onValueChange={setSelectedTool}>
                    <SelectTrigger className="w-full max-w-sm">
                      <SelectValue placeholder="Pick a tool…" />
                    </SelectTrigger>
                    <SelectContent>
                      {tools.data?.map((tool) => (
                        <SelectItem key={tool.name} value={tool.name}>
                          {tool.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <div className="text-sm font-medium">
                    Arguments (JSON)
                  </div>
                  <Textarea
                    className="font-mono text-xs"
                    rows={6}
                    value={argumentsText}
                    onChange={(e) => setArgumentsText(e.target.value)}
                    placeholder='{"payment_id": "pay_…"}'
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={() => callMutation.mutate()}
                    disabled={!selectedTool || callMutation.isPending}
                  >
                    {callMutation.isPending ? (
                      <LoaderCircle className="animate-spin" />
                    ) : (
                      <Play />
                    )}
                    Call
                  </Button>
                  {callMutation.isError ? (
                    <span className="text-destructive text-sm">
                      {errorMessage(callMutation.error)}
                    </span>
                  ) : null}
                </div>
                {callMutation.isSuccess && callMutation.data ? (
                  <div>
                    <div className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                      Result
                    </div>
                    <JsonView value={callMutation.data.result} />
                  </div>
                ) : null}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Select
              value={historyTool}
              onValueChange={(v) => {
                setHistoryTool(v);
                setOffset(0);
              }}
            >
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All tools</SelectItem>
                {tools.data?.map((tool) => (
                  <SelectItem key={tool.name} value={tool.name}>
                    {tool.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={historyStatus}
              onValueChange={(v) => {
                setHistoryStatus(v);
                setOffset(0);
              }}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All statuses</SelectItem>
                <SelectItem value="OK">OK</SelectItem>
                <SelectItem value="ERROR">ERROR</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {history.isError ? (
            <ErrorAlert title="Could not load tool calls" error={history.error} />
          ) : history.isLoading && !history.data ? (
            <TableSkeleton columns={6} />
          ) : history.data && history.data.items.length === 0 ? (
            <EmptyState
              icon={<History className="size-10" />}
              title="No tool calls yet"
              description="Calls appear here as soon as the agent or a human invokes a tool."
            />
          ) : (
            <>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">#</TableHead>
                      <TableHead>Tool</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Summary</TableHead>
                      <TableHead className="text-right">Duration</TableHead>
                      <TableHead>Caller</TableHead>
                      <TableHead>Run</TableHead>
                      <TableHead className="text-right">At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.data?.items.map((call) => (
                      <TableRow key={call.id}>
                        <TableCell className="font-mono text-xs tabular-nums">
                          {call.id}
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1.5">
                            <span className="font-mono text-xs">{call.tool}</span>
                            <Badge
                              variant={call.kind === "write" ? "warning" : "info"}
                              className="text-[10px]"
                            >
                              {call.kind}
                            </Badge>
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={call.status === "OK" ? "success" : "destructive"}
                          >
                            {call.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-72">
                          <span
                            className="block truncate text-xs"
                            title={call.result_summary ?? call.error ?? ""}
                          >
                            {call.error ? (
                              <span className="text-destructive">{call.error}</span>
                            ) : (
                              call.result_summary ?? "—"
                            )}
                          </span>
                        </TableCell>
                        <TableCell className="text-right text-xs tabular-nums">
                          {call.duration_ms} ms
                        </TableCell>
                        <TableCell className="text-xs">
                          {call.caller_email ?? "agent"}
                        </TableCell>
                        <TableCell>
                          {call.run_id ? (
                            <span className="font-mono text-[11px]">
                              {call.run_id}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-right text-xs tabular-nums whitespace-nowrap">
                          {fmtDateTime(call.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Pagination
                total={history.data?.total ?? 0}
                limit={PAGE_SIZE}
                offset={offset}
                onChange={setOffset}
              />
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
