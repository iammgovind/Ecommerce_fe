import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Bell, FileText, KeyRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorAlert } from "@/components/shared/error-alert";
import { JsonView } from "@/components/shared/json-view";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import * as miscApi from "@/api/misc";
import type {
  IdempotencyKeyOut,
  IncidentOut,
  IncidentSeverity,
  IncidentStatus,
  NotificationOut,
} from "@/api/types";
import { fmtDateTime } from "@/lib/format";

const PAGE_SIZE = 15;

const SEVERITY_VARIANT: Record<string, "destructive" | "warning" | "info"> = {
  SEV1: "destructive",
  SEV2: "warning",
  SEV3: "info",
};

const INCIDENT_STATUS_VARIANT: Record<
  string,
  "destructive" | "warning" | "success"
> = {
  OPEN: "destructive",
  MITIGATED: "warning",
  RESOLVED: "success",
};

const TEMPLATE_VARIANT: Record<string, "success" | "warning"> = {
  ORDER_RECOVERED: "success",
  REFUND_ISSUED: "warning",
};

// ---- Incident reports -----------------------------------------------------------

function IncidentReportDialog({
  report,
  onClose,
}: {
  report: IncidentOut | null;
  onClose: () => void;
}) {
  const query = useQuery({
    queryKey: ["incident-report", report?.incident_ref],
    queryFn: () => miscApi.getIncidentReport(report!.incident_ref),
    enabled: !!report,
  });

  const data = query.data ?? report;

  return (
    <Dialog open={!!report} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="font-mono">{data?.incident_ref}</span>
            {data ? (
              <Badge variant={SEVERITY_VARIANT[data.severity]}>
                {data.severity}
              </Badge>
            ) : null}
          </DialogTitle>
          <DialogDescription>{data?.title}</DialogDescription>
        </DialogHeader>
        {data ? (
          <div className="space-y-4">
            <p className="text-sm">{data.summary}</p>
            {data.root_cause ? (
              <div className="text-sm">
                <span className="font-medium">Root cause:</span>{" "}
                <span className="text-muted-foreground">{data.root_cause}</span>
              </div>
            ) : null}
            {data.actions_taken.length > 0 ? (
              <div>
                <div className="text-muted-foreground mb-1.5 text-xs font-medium tracking-wide uppercase">
                  Actions taken
                </div>
                <ul className="list-inside list-disc space-y-1 text-sm">
                  {data.actions_taken.map((action) => (
                    <li key={action}>{action}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {data.recommendations.length > 0 ? (
              <div>
                <div className="text-muted-foreground mb-1.5 text-xs font-medium tracking-wide uppercase">
                  Recommendations
                </div>
                <ul className="list-inside list-disc space-y-1 text-sm">
                  {data.recommendations.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {Object.keys(data.impact).length > 0 ? (
              <div>
                <div className="text-muted-foreground mb-1.5 text-xs font-medium tracking-wide uppercase">
                  Impact
                </div>
                <JsonView value={data.impact} maxHeight="max-h-40" />
              </div>
            ) : null}
            {data.timeline.length > 0 ? (
              <div>
                <div className="text-muted-foreground mb-1.5 text-xs font-medium tracking-wide uppercase">
                  Timeline
                </div>
                <JsonView value={data.timeline} maxHeight="max-h-56" />
              </div>
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function ReportsTab() {
  const [status, setStatus] = useState<IncidentStatus | "ALL">("ALL");
  const [severity, setSeverity] = useState<IncidentSeverity | "ALL">("ALL");
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<IncidentOut | null>(null);

  const query = useQuery({
    queryKey: ["incident-reports", status, severity, offset],
    queryFn: () =>
      miscApi.listIncidentReports({
        status: status === "ALL" ? undefined : status,
        severity: severity === "ALL" ? undefined : severity,
        limit: PAGE_SIZE,
        offset,
      }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select
          value={status}
          onValueChange={(v) => {
            setStatus(v as IncidentStatus | "ALL");
            setOffset(0);
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="OPEN">OPEN</SelectItem>
            <SelectItem value="MITIGATED">MITIGATED</SelectItem>
            <SelectItem value="RESOLVED">RESOLVED</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={severity}
          onValueChange={(v) => {
            setSeverity(v as IncidentSeverity | "ALL");
            setOffset(0);
          }}
        >
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All severities</SelectItem>
            <SelectItem value="SEV1">SEV1</SelectItem>
            <SelectItem value="SEV2">SEV2</SelectItem>
            <SelectItem value="SEV3">SEV3</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {query.isError ? (
        <ErrorAlert title="Could not load reports" error={query.error} />
      ) : query.isLoading && !query.data ? (
        <TableSkeleton columns={6} />
      ) : query.data && query.data.items.length === 0 ? (
        <EmptyState
          icon={<FileText className="size-10" />}
          title="No incident reports"
          description="Finalize an incident to generate its report."
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ref</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created by</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Resolved</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data?.items.map((report) => (
                  <TableRow
                    key={report.incident_ref}
                    className="cursor-pointer"
                    onClick={() => setSelected(report)}
                  >
                    <TableCell className="font-mono text-xs">
                      {report.incident_ref}
                    </TableCell>
                    <TableCell className="max-w-72">
                      <span className="block truncate" title={report.title}>
                        {report.title}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={SEVERITY_VARIANT[report.severity]}>
                        {report.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={INCIDENT_STATUS_VARIANT[report.status]}>
                        {report.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {report.created_by ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs tabular-nums whitespace-nowrap">
                      {fmtDateTime(report.created_at)}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs tabular-nums whitespace-nowrap">
                      {fmtDateTime(report.resolved_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination
            total={query.data?.total ?? 0}
            limit={PAGE_SIZE}
            offset={offset}
            onChange={setOffset}
          />
        </>
      )}

      <IncidentReportDialog
        report={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

// ---- Notifications ---------------------------------------------------------------

function NotificationsTab() {
  const [template, setTemplate] = useState("ALL");
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<NotificationOut | null>(null);

  const query = useQuery({
    queryKey: ["notifications", template, offset],
    queryFn: () =>
      miscApi.listNotifications({
        template: template === "ALL" ? undefined : template,
        limit: PAGE_SIZE,
        offset,
      }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-4">
      <Select
        value={template}
        onValueChange={(v) => {
          setTemplate(v);
          setOffset(0);
        }}
      >
        <SelectTrigger className="w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All templates</SelectItem>
          <SelectItem value="ORDER_RECOVERED">ORDER_RECOVERED</SelectItem>
          <SelectItem value="REFUND_ISSUED">REFUND_ISSUED</SelectItem>
        </SelectContent>
      </Select>

      {query.isError ? (
        <ErrorAlert title="Could not load notifications" error={query.error} />
      ) : query.isLoading && !query.data ? (
        <TableSkeleton columns={6} />
      ) : query.data && query.data.items.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-10" />}
          title="No notifications"
          description="Customer emails appear here once the agent sends them."
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Notification</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Template</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Incident</TableHead>
                  <TableHead className="text-right">Sent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data?.items.map((notification) => (
                  <TableRow
                    key={notification.notification_id}
                    className="cursor-pointer"
                    onClick={() => setSelected(notification)}
                  >
                    <TableCell className="max-w-44">
                      <span
                        className="block truncate font-mono text-xs"
                        title={notification.notification_id}
                      >
                        {notification.notification_id}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs">
                      {notification.channel}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={TEMPLATE_VARIANT[notification.template] ?? "secondary"}
                      >
                        {notification.template.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {notification.customer_email}
                    </TableCell>
                    <TableCell className="max-w-64">
                      <span className="block truncate" title={notification.subject}>
                        {notification.subject}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-[11px]">
                      {notification.incident_ref ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-right text-xs tabular-nums whitespace-nowrap">
                      {fmtDateTime(notification.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination
            total={query.data?.total ?? 0}
            limit={PAGE_SIZE}
            offset={offset}
            onChange={setOffset}
          />
        </>
      )}

      <Dialog
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="font-mono">{selected?.notification_id}</span>
              {selected ? (
                <Badge
                  variant={TEMPLATE_VARIANT[selected.template] ?? "secondary"}
                >
                  {selected.template}
                </Badge>
              ) : null}
            </DialogTitle>
            <DialogDescription>{selected?.subject}</DialogDescription>
          </DialogHeader>
          <div className="text-muted-foreground text-sm">
            To {selected?.customer_email} via {selected?.channel}
          </div>
          <pre className="bg-muted/60 max-h-72 overflow-auto rounded-md border p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">
            {selected?.body}
          </pre>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---- Idempotency keys --------------------------------------------------------------

function KeysTab() {
  const [action, setAction] = useState("ALL");
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<IdempotencyKeyOut | null>(null);

  const query = useQuery({
    queryKey: ["idempotency-keys", action, offset],
    queryFn: () =>
      miscApi.listIdempotencyKeys({
        action: action === "ALL" ? undefined : action,
        limit: PAGE_SIZE,
        offset,
      }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-4">
      <Select
        value={action}
        onValueChange={(v) => {
          setAction(v);
          setOffset(0);
        }}
      >
        <SelectTrigger className="w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All actions</SelectItem>
          <SelectItem value="replay">replay</SelectItem>
          <SelectItem value="refund">refund</SelectItem>
        </SelectContent>
      </Select>

      {query.isError ? (
        <ErrorAlert title="Could not load keys" error={query.error} />
      ) : query.isLoading && !query.data ? (
        <TableSkeleton columns={5} />
      ) : query.data && query.data.items.length === 0 ? (
        <EmptyState
          icon={<KeyRound className="size-10" />}
          title="No idempotency keys"
          description="Every replay and refund issues one so retries are safe."
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Key</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Caller</TableHead>
                  <TableHead className="text-right">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data?.items.map((key) => (
                  <TableRow
                    key={key.key}
                    className="cursor-pointer"
                    onClick={() => setSelected(key)}
                  >
                    <TableCell className="max-w-56">
                      <span
                        className="block truncate font-mono text-xs"
                        title={key.key}
                      >
                        {key.key}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={key.action === "replay" ? "info" : "warning"}>
                        {key.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-56">
                      <span
                        className="block truncate font-mono text-xs"
                        title={key.target}
                      >
                        {key.target}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs">
                      {key.caller_email ?? "agent"}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-right text-xs tabular-nums whitespace-nowrap">
                      {fmtDateTime(key.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination
            total={query.data?.total ?? 0}
            limit={PAGE_SIZE}
            offset={offset}
            onChange={setOffset}
          />
        </>
      )}

      <Dialog
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent className="max-h-[90svh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="size-4" />
              <span className="font-mono">{selected?.key}</span>
            </DialogTitle>
            <DialogDescription>
              {selected?.action} on {selected?.target}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <div className="text-muted-foreground mb-1.5 text-xs font-medium tracking-wide uppercase">
                Request
              </div>
              <JsonView value={selected?.request ?? {}} maxHeight="max-h-48" />
            </div>
            <div>
              <div className="text-muted-foreground mb-1.5 text-xs font-medium tracking-wide uppercase">
                Result
              </div>
              <JsonView value={selected?.result ?? {}} maxHeight="max-h-48" />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Incident reports, customer notifications and idempotency keys."
      />
      <Tabs defaultValue="reports">
        <TabsList>
          <TabsTrigger value="reports">
            <FileText />
            Incident reports
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="keys">
            <KeyRound />
            Idempotency keys
          </TabsTrigger>
        </TabsList>
        <TabsContent value="reports" className="mt-4">
          <ReportsTab />
        </TabsContent>
        <TabsContent value="notifications" className="mt-4">
          <NotificationsTab />
        </TabsContent>
        <TabsContent value="keys" className="mt-4">
          <KeysTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
